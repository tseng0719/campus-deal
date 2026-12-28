-- Campus Deal: separate super_admin and university_admin roles.
-- Run after 20261228000000_roles_and_review_workflow.sql. Existing rows are kept.
--
-- public.profiles.role:
--   student
--   merchant
--   university_admin  (always tied to one university_id)
--   super_admin       (platform-wide, university_id is null)

-- ---------------------------------------------------------------------------
-- 1. Split the legacy admin role
-- ---------------------------------------------------------------------------

drop policy if exists profiles_select on public.profiles;
alter table public.profiles drop constraint if exists profiles_admin_school_check;

do $$
begin
  if exists (
    select 1 from pg_enum e
    join pg_type t on t.oid = e.enumtypid
    join pg_namespace n on n.oid = t.typnamespace
    where n.nspname = 'public' and t.typname = 'user_role' and e.enumlabel = 'admin'
  ) then
    alter type public.user_role rename to user_role_legacy;
    create type public.user_role as enum ('student', 'merchant', 'university_admin', 'super_admin');
    alter table public.profiles alter column role drop default;
    alter table public.profiles
      alter column role type public.user_role
      using (
        case
          when role::text = 'admin' and university_id is null then 'super_admin'
          when role::text = 'admin' then 'university_admin'
          else role::text
        end
      )::public.user_role;
    alter table public.profiles alter column role set default 'student';
    drop type public.user_role_legacy;
  end if;
end $$;

alter table public.profiles add constraint profiles_admin_school_check check (
  (role <> 'university_admin' or university_id is not null)
  and (role <> 'super_admin' or university_id is null)
);
create index if not exists profiles_role_idx on public.profiles (role);

-- Accounts provisioned by the backend carry app_metadata.campus_role.
-- app_metadata can only be written with the service role key.
update public.profiles p
set role = 'super_admin', university_id = null, updated_at = now()
from auth.users u
where u.id = p.id
  and u.raw_app_meta_data ->> 'campus_role' = 'super_admin'
  and p.role <> 'super_admin';

-- ---------------------------------------------------------------------------
-- 2. Role helpers
-- ---------------------------------------------------------------------------

create or replace function campus_private.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'super_admin'
  );
$$;

create or replace function campus_private.school_admin_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select p.university_id from public.profiles p
  where p.id = (select auth.uid()) and p.role = 'university_admin';
$$;

create or replace function campus_private.can_manage_school(p_school uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid())
      and (
        p.role = 'super_admin'
        or (p.role = 'university_admin' and p.university_id is not null and p.university_id = p_school)
      )
  );
$$;

-- Legacy is_admin() now only covers the super admin and trusted workflow calls,
-- so older review functions cannot be used by university admins.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(current_setting('campus_deal.workflow', true), '') = 'on'
    or exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'super_admin'
    );
$$;

create or replace function public.admin_school_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select p.university_id
  from public.profiles p
  where p.id = (select auth.uid())
    and p.role = 'university_admin'
$$;

drop function if exists public.guard_admin_school();

create or replace function campus_private.can_see_submission(p_submission uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.campus_resource_submissions s
    where s.id = p_submission
      and (s.submitter_id = (select auth.uid()) or campus_private.is_super_admin())
  );
$$;

create or replace function campus_private.can_read_proof(p_name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    split_part(p_name, '/', 1) = (select auth.uid())::text
    or campus_private.is_super_admin()
    or (
      campus_private.school_admin_id() is not null
      and exists (
        select 1 from public.student_verifications v
        where v.document_path = p_name
          and v.user_id::text = split_part(p_name, '/', 1)
          and v.university_id = campus_private.school_admin_id()
      )
    );
$$;

-- ---------------------------------------------------------------------------
-- 3. Guard triggers
-- ---------------------------------------------------------------------------

create or replace function public.guard_report_update()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if current_user not in ('authenticated', 'anon') or campus_private.is_super_admin() then
    return new;
  end if;
  raise exception 'super admin only';
end;
$$;

create or replace function campus_private.guard_submission_review_scope()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if campus_private.school_admin_id() is not null then
    raise exception 'super admin only';
  end if;
  return new;
end;
$$;

create or replace function public.guard_offer_write()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if new.source_type = 'admin_curated' then
    new.deal_type := 'official_curated';
  elsif new.deal_type is null or new.deal_type = 'official_curated' then
    new.deal_type := 'merchant_deal';
  end if;

  if current_user not in ('authenticated', 'anon') then
    return new;
  end if;
  if not campus_private.is_super_admin() then
    raise exception 'offers can only be changed through the review workflow';
  end if;
  if tg_op = 'UPDATE' and old.source_type = 'merchant' and new.source_type is distinct from old.source_type then
    raise exception 'cannot convert a merchant offer into an official offer';
  end if;
  if new.source_type = 'admin_curated' and (new.merchant_id is not null or new.redemption_type = 'platform_coupon') then
    raise exception 'official curated offers cannot use merchant coupons';
  end if;
  if tg_op = 'UPDATE' and old.source_type = 'merchant' and new.deal_type is distinct from old.deal_type then
    raise exception 'merchant deal type can only change through the merchant workflow';
  end if;
  if new.source_type = 'merchant' and new.status = 'published'
     and (tg_op = 'INSERT' or old.status is distinct from 'published') then
    raise exception 'merchant offers must be published through review';
  end if;
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- 4. Workflow functions
-- ---------------------------------------------------------------------------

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
  v_note text := trim(coalesce(p_note, ''));
begin
  if coalesce(campus_private.my_role(), '') not in ('super_admin', 'university_admin') then
    raise exception 'admin only';
  end if;
  if p_decision not in ('verified', 'rejected') then
    raise exception 'invalid decision';
  end if;
  if p_decision = 'rejected' and v_note = '' then
    raise exception 'a note is required';
  end if;

  select * into v from public.student_verifications where id = p_id for update;
  if not found then
    raise exception 'verification not found';
  end if;
  if not campus_private.can_manage_school(v.university_id) then
    raise exception 'school admins can only review their own school';
  end if;
  if v.status <> 'pending' and not campus_private.is_super_admin() then
    raise exception 'verification is not pending';
  end if;

  perform campus_private.begin_workflow();
  update public.student_verifications
  set status = p_decision::public.student_verification_status,
      review_note = v_note,
      reviewed_by = auth.uid(),
      reviewed_at = now(),
      updated_at = now()
  where id = v.id;
  perform campus_private.end_workflow();

  perform campus_private.audit(
    case when p_decision = 'verified' then 'approve_student_verification' else 'reject_student_verification' end,
    'student_verification', v.id, jsonb_build_object('user_id', v.user_id, 'note', v_note)
  );
  perform campus_private.notify(
    v.user_id,
    case when p_decision = 'verified' then 'verification_approved' else 'verification_rejected' end,
    case when p_decision = 'verified' then '學生身分已通過' else '學生身分未通過' end,
    case when p_decision = 'verified' then 'Student verification approved' else 'Student verification rejected' end,
    coalesce(nullif(v_note, ''), '你現在可以領取商家優惠券。'),
    coalesce(nullif(v_note, ''), 'You can now claim merchant coupons.'),
    '/student/verification'
  );
  return v.id;
end;
$$;

create or replace function public.admin_review_school_admin(p_id uuid, p_decision text, p_note text default '')
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v public.school_admin_applications%rowtype;
  v_note text := trim(coalesce(p_note, ''));
begin
  if not campus_private.is_super_admin() then
    raise exception 'super admin only';
  end if;
  if p_decision not in ('approved', 'rejected') then
    raise exception 'invalid decision';
  end if;
  if p_decision = 'rejected' and v_note = '' then
    raise exception 'a note is required';
  end if;
  select * into v from public.school_admin_applications where id = p_id for update;
  if not found or v.status <> 'pending' then
    raise exception 'application is not pending';
  end if;
  update public.school_admin_applications
  set status = p_decision, review_note = v_note, reviewed_by = auth.uid(), reviewed_at = now(), updated_at = now()
  where id = v.id;
  if p_decision = 'approved' then
    perform campus_private.begin_workflow();
    update public.profiles
    set role = 'university_admin', university_id = v.university_id, updated_at = now()
    where id = v.user_id and role = 'student';
    if not found then
      raise exception 'applicant is no longer eligible';
    end if;
    perform campus_private.end_workflow();
  end if;
  perform campus_private.audit('review_school_admin', 'school_admin_application', v.id,
    jsonb_build_object('decision', p_decision, 'user_id', v.user_id, 'university_id', v.university_id, 'note', v_note));
  perform campus_private.notify(
    v.user_id, 'school_admin_' || p_decision,
    case when p_decision = 'approved' then '學校管理員資格已通過' else '學校管理員申請未通過' end,
    case when p_decision = 'approved' then 'School admin approved' else 'School admin application rejected' end,
    coalesce(nullif(v_note, ''), '重新登入後即可進入學校管理後台。'),
    coalesce(nullif(v_note, ''), 'Sign in again to open the school admin portal.'),
    case when p_decision = 'approved' then '/admin' else '/register/school-admin' end
  );
  return v.id;
end;
$$;

create or replace function public.admin_set_school_admin(p_user_id uuid, p_university_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v public.profiles%rowtype;
begin
  if not campus_private.is_super_admin() then
    raise exception 'super admin only';
  end if;
  if p_user_id = auth.uid() then
    raise exception 'cannot change your own role';
  end if;
  select * into v from public.profiles where id = p_user_id for update;
  if not found then
    raise exception 'user not found';
  end if;
  perform campus_private.begin_workflow();
  if p_university_id is null then
    if v.role <> 'university_admin' then
      raise exception 'user is not a school admin';
    end if;
    update public.profiles set role = 'student', updated_at = now() where id = v.id;
  else
    if v.role in ('merchant', 'super_admin') then
      raise exception 'this account cannot become a school admin';
    end if;
    if not exists (select 1 from public.universities s where s.id = p_university_id and s.is_active) then
      raise exception 'invalid school';
    end if;
    update public.profiles set role = 'university_admin', university_id = p_university_id, updated_at = now() where id = v.id;
  end if;
  perform campus_private.end_workflow();
  perform campus_private.audit('set_school_admin', 'profile', v.id,
    jsonb_build_object('university_id', p_university_id));
  return v.id;
end;
$$;

create or replace function public.review_campus_partnership(
  p_offer_id uuid, p_university_id uuid, p_decision text, p_note text default ''
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v public.offers%rowtype;
  v_link public.offer_universities%rowtype;
  v_note text := trim(coalesce(p_note, ''));
  v_approved int;
  v_pending int;
  v_owner uuid;
  v_school text;
begin
  if campus_private.my_role() is distinct from 'university_admin' then
    raise exception 'only the partner school admin can confirm';
  end if;
  if p_university_id is null or campus_private.school_admin_id() is distinct from p_university_id then
    raise exception 'school admins can only review their own school';
  end if;
  if p_decision not in ('approved', 'rejected') then
    raise exception 'invalid decision';
  end if;
  if p_decision = 'rejected' and v_note = '' then
    raise exception 'a note is required';
  end if;

  select * into v from public.offers where id = p_offer_id for update;
  if not found or v.deal_type <> 'campus_partnership' then
    raise exception 'campus partnership not found';
  end if;
  if v.status not in ('pending_review', 'published', 'rejected') then
    raise exception 'offer is not open for review';
  end if;
  select * into v_link from public.offer_universities
  where offer_id = v.id and university_id = p_university_id for update;
  if not found then
    raise exception 'this school is not part of the partnership';
  end if;
  if v_link.review_status <> 'pending' and not (v_link.review_status = 'approved' and p_decision = 'rejected') then
    raise exception 'this school has already reviewed the partnership';
  end if;
  if p_decision = 'approved' and not campus_private.merchant_is_approved(v.merchant_id) then
    raise exception 'MERCHANT_NOT_APPROVED';
  end if;

  perform campus_private.begin_workflow();
  update public.offer_universities
  set review_status = p_decision
  where offer_id = v.id and university_id = p_university_id;

  select count(*) filter (where review_status = 'approved'), count(*) filter (where review_status = 'pending')
  into v_approved, v_pending
  from public.offer_universities where offer_id = v.id;

  update public.offers
  set status = case
        when v_approved > 0 then 'published'::public.offer_status
        when v_pending > 0 then 'pending_review'::public.offer_status
        else 'rejected'::public.offer_status end,
      last_verified_at = case when p_decision = 'approved' then now() else last_verified_at end,
      updated_at = now()
  where id = v.id;
  perform campus_private.end_workflow();

  insert into public.offer_reviews (offer_id, university_id, reviewer_id, decision, note)
  values (v.id, p_university_id, auth.uid(), p_decision, v_note);
  perform campus_private.audit('review_campus_partnership', 'offer', v.id,
    jsonb_build_object('decision', p_decision, 'university_id', p_university_id, 'title', v.title, 'note', v_note));
  select owner_id into v_owner from public.merchants where id = v.merchant_id;
  select name_zh into v_school from public.universities where id = p_university_id;
  perform campus_private.notify(
    v_owner, 'partnership_' || p_decision,
    case when p_decision = 'approved' then '校級特約已確認' else '校級特約未通過' end,
    case when p_decision = 'approved' then 'Campus partnership confirmed' else 'Campus partnership rejected' end,
    coalesce(v_school, '') || ' · ' || v.title || case when v_note <> '' then '：' || v_note else '' end,
    coalesce(v_school, '') || ' · ' || v.title || case when v_note <> '' then ': ' || v_note else '' end,
    '/merchant/offers'
  );
  return v.id;
end;
$$;

-- User and permission management for the super admin.
-- super_admin itself is only provisioned by the backend.
create or replace function public.super_admin_update_user(
  p_user_id uuid,
  p_role text,
  p_university_id uuid default null,
  p_student_status text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.profiles%rowtype;
  v_school uuid := p_university_id;
  v_status public.student_verification_status;
  v_verification uuid;
begin
  if not campus_private.is_super_admin() then
    raise exception 'super admin only';
  end if;
  if p_user_id = (select auth.uid()) then
    raise exception 'cannot change your own role';
  end if;
  if p_role not in ('student', 'merchant', 'university_admin') then
    raise exception 'invalid role';
  end if;
  select * into v from public.profiles where id = p_user_id for update;
  if not found then
    raise exception 'user not found';
  end if;
  if v.role = 'super_admin' then
    raise exception 'cannot change a super admin';
  end if;

  if p_role = 'merchant' then
    if not exists (select 1 from public.merchants m where m.owner_id = v.id) then
      raise exception 'merchant account needs a merchant profile';
    end if;
    v_school := null;
  elsif p_role = 'university_admin' then
    if v_school is null or not exists (select 1 from public.universities s where s.id = v_school and s.is_active) then
      raise exception 'invalid school';
    end if;
  elsif v_school is not null and not exists (select 1 from public.universities s where s.id = v_school) then
    raise exception 'invalid school';
  end if;

  v_status := v.student_status;
  if p_role = 'student' and nullif(p_student_status, '') is not null then
    if p_student_status not in ('unverified', 'pending', 'verified', 'rejected') then
      raise exception 'invalid student status';
    end if;
    v_status := p_student_status::public.student_verification_status;
  end if;
  if p_role = 'student' and v_status in ('verified', 'pending') and v_school is null then
    raise exception 'invalid school';
  end if;

  perform campus_private.begin_workflow();
  update public.profiles
  set role = p_role::public.user_role,
      university_id = v_school,
      student_status = v_status,
      updated_at = now()
  where id = v.id;

  if p_role = 'student' then
    select s.id into v_verification from public.student_verifications s
    where s.user_id = v.id order by s.created_at desc limit 1;
    if v_verification is not null and v_school is not null then
      update public.student_verifications s
      set status = v_status,
          university_id = v_school,
          reviewed_by = case when s.status is distinct from v_status then (select auth.uid()) else s.reviewed_by end,
          reviewed_at = case when s.status is distinct from v_status then now() else s.reviewed_at end,
          updated_at = now()
      where s.id = v_verification
        and (s.status is distinct from v_status or s.university_id is distinct from v_school);
    end if;
  end if;
  perform campus_private.end_workflow();

  perform campus_private.audit('update_user_permissions', 'profile', v.id, jsonb_build_object(
    'from_role', v.role, 'to_role', p_role,
    'from_university_id', v.university_id, 'to_university_id', v_school,
    'from_student_status', v.student_status, 'to_student_status', v_status
  ));
  return v.id;
end;
$$;

create or replace function public.super_admin_user_emails()
returns table (id uuid, email text, last_sign_in_at timestamptz)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not campus_private.is_super_admin() then
    raise exception 'super admin only';
  end if;
  return query select u.id, u.email::text, u.last_sign_in_at from auth.users u;
end;
$$;

-- ---------------------------------------------------------------------------
-- 5. Row level security
-- ---------------------------------------------------------------------------

create policy profiles_select on public.profiles for select to authenticated using (
  id = (select auth.uid())
  or (select campus_private.is_super_admin())
  or (role = 'student' and university_id = (select campus_private.school_admin_id()))
);

drop policy if exists audit_logs_select on public.audit_logs;
create policy audit_logs_select on public.audit_logs for select to authenticated using (
  (select campus_private.is_super_admin())
  or (actor_id = (select auth.uid()) and (select campus_private.my_role()) = 'university_admin')
);
drop policy if exists audit_logs_insert on public.audit_logs;
create policy audit_logs_insert on public.audit_logs for insert to authenticated with check (
  actor_id = (select auth.uid()) and (select campus_private.my_role()) in ('super_admin', 'university_admin')
);

drop policy if exists campus_reports_select on public.campus_resource_reports;
create policy campus_reports_select on public.campus_resource_reports for select to authenticated using (
  reporter_id = (select auth.uid()) or (select campus_private.is_super_admin())
);
drop policy if exists campus_reports_update on public.campus_resource_reports;
create policy campus_reports_update on public.campus_resource_reports for update to authenticated
  using ((select campus_private.is_super_admin()))
  with check ((select campus_private.is_super_admin()));

drop policy if exists submissions_select on public.campus_resource_submissions;
create policy submissions_select on public.campus_resource_submissions for select to authenticated using (
  submitter_id = (select auth.uid()) or (select campus_private.is_super_admin())
);

-- ---------------------------------------------------------------------------
-- 6. Function privileges
-- ---------------------------------------------------------------------------

revoke all on function public.super_admin_update_user(uuid, text, uuid, text) from public, anon;
grant execute on function public.super_admin_update_user(uuid, text, uuid, text) to authenticated;
revoke all on function public.super_admin_user_emails() from public, anon;
grant execute on function public.super_admin_user_emails() to authenticated;
revoke all on function public.admin_review_submission(uuid, text, text, uuid, uuid) from public, anon;
grant execute on function public.admin_review_submission(uuid, text, text, uuid, uuid) to authenticated;

notify pgrst, 'reload schema';
