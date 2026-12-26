-- Keep student verification, profile.student_status, and claim gating in sync.
-- profiles policies currently recurse because they query profiles through a non-definer helper.
-- service_role also needs explicit table grants after the Data API exposure change.

grant usage on schema public to service_role;
grant select, insert, update, delete on table public.profiles to service_role;
grant select, insert, update, delete on table public.student_verifications to service_role;
grant select, insert, update, delete on table public.notifications to service_role;
grant select, insert on table public.audit_logs to service_role;
grant select, update on table public.profiles to authenticated;
grant select, insert, update on table public.student_verifications to authenticated;
grant select, update on table public.notifications to authenticated;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

do $$
declare
  r record;
begin
  for r in
    select policyname
    from pg_policies
    where schemaname = 'public' and tablename = 'profiles'
  loop
    execute format('drop policy if exists %I on public.profiles', r.policyname);
  end loop;
end $$;

alter table public.profiles enable row level security;

create policy profiles_select_own_or_admin
  on public.profiles
  for select
  to authenticated
  using (
    id = (select auth.uid())
    or public.is_admin()
  );

create policy profiles_update_own
  on public.profiles
  for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create policy profiles_admin_update
  on public.profiles
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create or replace function public.guard_profile_write()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if auth.uid() is null or public.is_admin() then
    new.updated_at = now();
    return new;
  end if;

  if current_setting('campus_deal.sync_student_status', true) = 'on' then
    new.updated_at = now();
    return new;
  end if;

  if new.id is distinct from auth.uid() then
    raise exception 'cannot edit another profile';
  end if;
  if new.role is distinct from old.role
     or new.student_status is distinct from old.student_status then
    raise exception 'cannot change role or verification status';
  end if;
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_guard_write on public.profiles;
create trigger profiles_guard_write
  before update on public.profiles
  for each row execute function public.guard_profile_write();

revoke all on function public.guard_profile_write() from public;

create or replace function public.guard_student_verification_write()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if auth.uid() is null or public.is_admin() then
    new.updated_at = now();
    return new;
  end if;

  if new.user_id is distinct from auth.uid() then
    raise exception 'cannot edit another student verification';
  end if;
  if tg_op = 'INSERT' and new.status is distinct from 'pending' then
    raise exception 'students can only submit pending verifications';
  end if;
  if tg_op = 'UPDATE' then
    if old.status = 'verified' then
      raise exception 'verified applications cannot be changed by the student';
    end if;
    if new.status is distinct from 'pending' then
      raise exception 'students can only keep a verification pending';
    end if;
    new.reviewed_by = null;
    new.reviewed_at = null;
    new.review_note = '';
  end if;
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists student_verifications_guard_write on public.student_verifications;
create trigger student_verifications_guard_write
  before insert or update on public.student_verifications
  for each row execute function public.guard_student_verification_write();

revoke all on function public.guard_student_verification_write() from public;

create or replace function public.sync_student_status_from_verification()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform set_config('campus_deal.sync_student_status', 'on', true);
  update public.profiles
  set student_status = new.status::public.student_verification_status,
      university_id = coalesce(new.university_id, university_id),
      updated_at = now()
  where id = new.user_id
    and role = 'student';
  return new;
end;
$$;

drop trigger if exists student_verifications_sync_profile on public.student_verifications;
create trigger student_verifications_sync_profile
  after insert or update of status, university_id on public.student_verifications
  for each row execute function public.sync_student_status_from_verification();

revoke all on function public.sync_student_status_from_verification() from public;

create or replace function public.admin_review_student_verification(
  p_id uuid,
  p_decision text,
  p_note text default ''
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v public.student_verifications%rowtype;
  v_school uuid;
begin
  if not public.is_admin() then
    raise exception 'admin only';
  end if;
  if p_decision not in ('verified', 'rejected') then
    raise exception 'invalid decision';
  end if;
  if p_decision = 'rejected' and length(trim(coalesce(p_note, ''))) = 0 then
    raise exception 'a note is required';
  end if;

  select * into v
  from public.student_verifications
  where id = p_id
  for update;

  if not found then
    raise exception 'verification not found';
  end if;

  v_school := public.admin_school_id();
  if v_school is not null and v.university_id is distinct from v_school then
    raise exception 'school admins can only review their own school';
  end if;

  update public.student_verifications
  set status = p_decision,
      review_note = trim(coalesce(p_note, '')),
      reviewed_by = auth.uid(),
      reviewed_at = now(),
      updated_at = now()
  where id = v.id;

  insert into public.audit_logs (actor_id, action, entity_type, entity_id, meta)
  values (
    auth.uid(),
    case when p_decision = 'verified' then 'approve_student_verification' else 'reject_student_verification' end,
    'student_verification',
    v.id::text,
    jsonb_build_object('user_id', v.user_id, 'note', trim(coalesce(p_note, '')))
  );

  insert into public.notifications (user_id, kind, title_zh, title_en, body_zh, body_en, href)
  values (
    v.user_id,
    case when p_decision = 'verified' then 'verification_approved' else 'verification_rejected' end,
    case when p_decision = 'verified' then '學生身分已通過' else '學生身分未通過' end,
    case when p_decision = 'verified' then 'Student verification approved' else 'Student verification rejected' end,
    case
      when length(trim(coalesce(p_note, ''))) > 0 then trim(p_note)
      when p_decision = 'verified' then '你現在可以領取合作商家優惠券。'
      else '請依退回原因補正後重新提交。'
    end,
    case
      when length(trim(coalesce(p_note, ''))) > 0 then trim(p_note)
      when p_decision = 'verified' then 'You can now claim partner coupons.'
      else 'Please update your application and submit again.'
    end,
    '/student/verification'
  );

  return v.id;
end;
$$;

revoke all on function public.admin_review_student_verification(uuid, text, text) from public;
grant execute on function public.admin_review_student_verification(uuid, text, text) to authenticated;

-- Existing reviewed rows do not re-fire the status trigger, so copy the latest decision onto student profiles.
with latest as (
  select distinct on (user_id)
    user_id,
    status,
    university_id
  from public.student_verifications
  order by user_id, created_at desc
)
update public.profiles as p
set
  student_status = latest.status::public.student_verification_status,
  university_id = coalesce(latest.university_id, p.university_id),
  updated_at = now()
from latest
where p.id = latest.user_id
  and p.role = 'student'
  and latest.status in ('pending', 'verified', 'rejected');
