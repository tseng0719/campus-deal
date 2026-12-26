-- Final presentation: dashboard-safe admin RPCs, verification review, and profiles RLS without recursion.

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
  if public.is_admin() then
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

  update public.profiles
  set student_status = case when p_decision = 'verified' then 'verified'::public.student_verification_status else 'rejected'::public.student_verification_status end,
      university_id = coalesce(v.university_id, university_id),
      updated_at = now()
  where id = v.user_id;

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
    trim(coalesce(p_note, '')),
    trim(coalesce(p_note, '')),
    '/student/verification'
  );

  return v.id;
end;
$$;

revoke all on function public.admin_review_student_verification(uuid, text, text) from public;
grant execute on function public.admin_review_student_verification(uuid, text, text) to authenticated;

create or replace function public.admin_set_merchant_status(
  p_id uuid,
  p_status text
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v public.merchants%rowtype;
begin
  if not public.is_admin() then
    raise exception 'admin only';
  end if;
  if public.admin_school_id() is not null then
    raise exception 'platform admin only';
  end if;
  if p_status not in ('approved', 'rejected', 'suspended', 'pending') then
    raise exception 'invalid merchant status';
  end if;

  select * into v from public.merchants where id = p_id for update;
  if not found then
    raise exception 'merchant not found';
  end if;

  update public.merchants
  set status = p_status::public.merchant_status,
      updated_at = now()
  where id = v.id;

  if p_status = 'approved' then
    update public.profiles
    set role = 'merchant',
        updated_at = now()
    where id = v.owner_id
      and role <> 'admin';
  end if;

  insert into public.audit_logs (actor_id, action, entity_type, entity_id, meta)
  values (
    auth.uid(),
    'set_merchant_status',
    'merchant',
    v.id::text,
    jsonb_build_object('status', p_status, 'name', v.name)
  );

  return v.id;
end;
$$;

revoke all on function public.admin_set_merchant_status(uuid, text) from public;
grant execute on function public.admin_set_merchant_status(uuid, text) to authenticated;

create or replace function public.admin_set_partner_offer_status(
  p_id uuid,
  p_status text
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v public.offers%rowtype;
begin
  if not public.is_admin() then
    raise exception 'admin only';
  end if;
  if public.admin_school_id() is not null then
    raise exception 'platform admin only';
  end if;
  if p_status not in ('published', 'rejected', 'archived', 'draft') then
    raise exception 'invalid offer status';
  end if;

  select * into v
  from public.offers
  where id = p_id
    and source_type = 'merchant'
  for update;

  if not found then
    raise exception 'partner offer not found';
  end if;

  update public.offers
  set status = p_status::public.offer_status,
      last_verified_at = case when p_status = 'published' then now() else last_verified_at end,
      updated_at = now()
  where id = v.id;

  insert into public.audit_logs (actor_id, action, entity_type, entity_id, meta)
  values (
    auth.uid(),
    'set_partner_offer_status',
    'offer',
    v.id::text,
    jsonb_build_object('status', p_status, 'title', v.title)
  );

  return v.id;
end;
$$;

revoke all on function public.admin_set_partner_offer_status(uuid, text) from public;
grant execute on function public.admin_set_partner_offer_status(uuid, text) to authenticated;

-- Demo admin currently operates as the course Administrator account.
update public.profiles
set university_id = null,
    display_name = '平台管理員',
    updated_at = now()
where id = '33333333-3333-4333-8333-333333333302'
  and role = 'admin';
