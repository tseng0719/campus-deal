-- Students may submit campus resources only for their own school.
-- Nationwide submissions stay school-less and are reviewed by the super admin.

create or replace function public.guard_submission_write()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_school uuid;
begin
  if public.is_admin() then
    new.updated_at = now();
    return new;
  end if;

  if tg_op = 'UPDATE'
     and campus_private.school_admin_id() is not null
     and old.info_scope = 'campus'
     and old.university_id is not distinct from campus_private.school_admin_id() then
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

  select university_id into v_school
  from public.profiles
  where id = auth.uid();

  if new.info_scope = 'campus' then
    if v_school is null then
      raise exception 'set your school before a campus submission';
    end if;
    if new.university_id is distinct from v_school then
      raise exception 'campus submissions must use your own school';
    end if;
  elsif new.info_scope = 'nationwide' then
    new.university_id := null;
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

notify pgrst, 'reload schema';
