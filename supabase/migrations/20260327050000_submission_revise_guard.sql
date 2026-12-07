-- Students can only point a revision at a record they already had published.
-- Favorites and offer reports stay limited to student accounts.

create or replace function public.guard_submission_write()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if public.is_admin() then
    new.updated_at = now();
    return new;
  end if;

  if new.info_scope = 'campus' and new.revises_offer_id is not null then
    raise exception 'campus submissions cannot revise an offer';
  end if;
  if new.info_scope = 'nationwide' and new.revises_item_id is not null then
    raise exception 'nationwide submissions cannot revise a campus item';
  end if;
  if new.revises_item_id is not null and not exists (
    select 1
    from public.campus_resource_submissions prior
    where prior.submitter_id = auth.uid()
      and prior.status = 'approved'
      and prior.published_item_id = new.revises_item_id
  ) then
    raise exception 'cannot revise another record';
  end if;
  if new.revises_offer_id is not null and not exists (
    select 1
    from public.campus_resource_submissions prior
    where prior.submitter_id = auth.uid()
      and prior.status = 'approved'
      and prior.published_offer_id = new.revises_offer_id
  ) then
    raise exception 'cannot revise another record';
  end if;

  if tg_op = 'INSERT' then
    if new.submitter_id is distinct from auth.uid() then
      raise exception 'cannot submit for another user';
    end if;
    if new.status not in ('draft', 'pending') then
      raise exception 'invalid submission status';
    end if;
    new.reviewed_by = null;
    new.reviewed_at = null;
    new.published_item_id = null;
    new.published_offer_id = null;
    new.updated_at = now();
    return new;
  end if;

  if old.submitter_id is distinct from auth.uid() then
    raise exception 'cannot edit another submission';
  end if;
  if old.status = 'approved' or old.status = 'withdrawn' then
    raise exception 'this submission can no longer be edited';
  end if;
  if new.status not in ('draft', 'pending', 'withdrawn') then
    raise exception 'invalid submission status';
  end if;
  if new.submitter_id is distinct from old.submitter_id
     or new.published_item_id is distinct from old.published_item_id
     or new.published_offer_id is distinct from old.published_offer_id
     or new.reviewed_by is distinct from old.reviewed_by
     or new.reviewed_at is distinct from old.reviewed_at
     or new.revises_item_id is distinct from old.revises_item_id
     or new.revises_offer_id is distinct from old.revises_offer_id then
    raise exception 'cannot change review fields';
  end if;
  new.updated_at = now();
  return new;
end;
$$;

revoke all on function public.guard_submission_write() from public;

create or replace function public.guard_student_favorite()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if auth.uid() is null then
    return new;
  end if;
  if new.user_id is distinct from auth.uid() then
    raise exception 'cannot save for another user';
  end if;
  if not exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'student'
  ) then
    raise exception 'only students can save favorites';
  end if;
  return new;
end;
$$;

drop trigger if exists favorites_student_guard on public.favorites;
create trigger favorites_student_guard
  before insert or update on public.favorites
  for each row execute function public.guard_student_favorite();

drop trigger if exists campus_favorites_student_guard on public.campus_resource_favorites;
create trigger campus_favorites_student_guard
  before insert or update on public.campus_resource_favorites
  for each row execute function public.guard_student_favorite();

revoke all on function public.guard_student_favorite() from public;

drop policy if exists reports_insert on public.reports;
create policy reports_insert
  on public.reports
  for insert
  to authenticated
  with check (
    reporter_id = (select auth.uid())
    and status = 'open'
    and exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'student'
    )
  );
