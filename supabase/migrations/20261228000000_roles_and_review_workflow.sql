-- Campus Deal role permissions and review workflow.
-- Additive only: no existing rows are deleted.
--
-- Roles stay on public.profiles.role:
--   student
--   merchant
--   admin + university_id      = school admin
--   admin + university_id null = super admin

create schema if not exists campus_private;
revoke all on schema campus_private from public;
grant usage on schema campus_private to anon, authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 1. Role helpers
-- ---------------------------------------------------------------------------

create or replace function campus_private.my_role()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select p.role::text from public.profiles p where p.id = (select auth.uid());
$$;

create or replace function campus_private.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'admin' and p.university_id is null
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
  where p.id = (select auth.uid()) and p.role = 'admin';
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
      and p.role = 'admin'
      and (p.university_id is null or p.university_id = p_school)
  );
$$;

create or replace function campus_private.owns_merchant(p_merchant uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.merchants m
    where m.id = p_merchant and m.owner_id = (select auth.uid())
  );
$$;

create or replace function campus_private.merchant_is_approved(p_merchant uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.merchants m where m.id = p_merchant and m.status = 'approved'
  );
$$;

create or replace function campus_private.owns_offer(p_offer uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.offers o
    join public.merchants m on m.id = o.merchant_id
    where o.id = p_offer and m.owner_id = (select auth.uid())
  );
$$;

-- Legacy is_admin() is kept for existing triggers. Inside a trusted workflow
-- function it also reports true so older guard triggers do not block it.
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
      where p.id = (select auth.uid()) and p.role = 'admin'
    );
$$;

create or replace function campus_private.begin_workflow()
returns void
language sql
volatile
set search_path = ''
as $$
  select set_config('campus_deal.workflow', 'on', true);
$$;

create or replace function campus_private.end_workflow()
returns void
language sql
volatile
set search_path = ''
as $$
  select set_config('campus_deal.workflow', 'off', true);
$$;

create or replace function campus_private.audit(p_action text, p_entity text, p_id uuid, p_meta jsonb)
returns void
language sql
volatile
security definer
set search_path = ''
as $$
  insert into public.audit_logs (actor_id, action, entity_type, entity_id, meta)
  values ((select auth.uid()), p_action, p_entity, p_id, coalesce(p_meta, '{}'::jsonb));
$$;

create or replace function campus_private.notify(
  p_user uuid, p_kind text, p_title_zh text, p_title_en text, p_body_zh text, p_body_en text, p_href text
)
returns void
language sql
volatile
security definer
set search_path = ''
as $$
  insert into public.notifications (user_id, kind, title_zh, title_en, body_zh, body_en, href)
  select p_user, p_kind, p_title_zh, p_title_en, coalesce(p_body_zh, ''), coalesce(p_body_en, ''), coalesce(p_href, '')
  where p_user is not null;
$$;

-- ---------------------------------------------------------------------------
-- 2. Schema additions
-- ---------------------------------------------------------------------------

alter table public.offers
  add column if not exists deal_type text,
  add column if not exists partnership_unit text not null default '',
  add column if not exists submitted_at timestamptz;

update public.offers
set deal_type = case when source_type = 'admin_curated' then 'official_curated' else 'merchant_deal' end
where deal_type is null;

alter table public.offers drop constraint if exists offers_deal_type_check;
alter table public.offers add constraint offers_deal_type_check check (
  (source_type = 'admin_curated' and deal_type = 'official_curated')
  or (source_type = 'merchant' and deal_type in ('merchant_deal', 'campus_partnership'))
);

create index if not exists offers_deal_type_status_idx on public.offers (deal_type, status);
create index if not exists offers_merchant_id_idx on public.offers (merchant_id);

alter table public.offer_universities
  add column if not exists review_status text not null default 'approved';

alter table public.offer_universities drop constraint if exists offer_universities_review_status_check;
alter table public.offer_universities add constraint offer_universities_review_status_check
  check (review_status in ('pending', 'approved', 'rejected'));

create index if not exists offer_universities_school_idx
  on public.offer_universities (university_id, review_status);

create table if not exists public.offer_reviews (
  id uuid primary key default gen_random_uuid(),
  offer_id uuid not null references public.offers (id) on delete cascade,
  university_id uuid references public.universities (id) on delete set null,
  reviewer_id uuid references public.profiles (id) on delete set null,
  decision text not null check (decision in ('approved', 'rejected', 'archived')),
  note text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists offer_reviews_offer_idx on public.offer_reviews (offer_id, created_at desc);

create table if not exists public.merchant_applications (
  merchant_id uuid primary key references public.merchants (id) on delete cascade,
  owner_id uuid not null references public.profiles (id) on delete cascade,
  contact_name text not null default '',
  contact_phone text not null default '',
  application_note text not null default '',
  review_note text not null default '',
  reviewed_by uuid references public.profiles (id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists merchant_applications_owner_idx on public.merchant_applications (owner_id);

create table if not exists public.school_admin_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  university_id uuid not null references public.universities (id) on delete cascade,
  applicant_name text not null default '',
  unit_title text not null default '',
  contact text not null default '',
  note text not null default '',
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  review_note text not null default '',
  reviewed_by uuid references public.profiles (id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists school_admin_applications_pending_uidx
  on public.school_admin_applications (user_id) where status = 'pending';
create index if not exists school_admin_applications_status_idx
  on public.school_admin_applications (status, created_at desc);

create index if not exists student_verifications_school_status_idx
  on public.student_verifications (university_id, status);
create index if not exists student_verifications_user_idx
  on public.student_verifications (user_id, created_at desc);
create index if not exists coupons_user_idx on public.coupons (user_id);
create index if not exists coupons_offer_idx on public.coupons (offer_id);
create index if not exists redemptions_merchant_idx on public.redemptions (merchant_id, redeemed_at desc);
create index if not exists merchants_owner_idx on public.merchants (owner_id);
create index if not exists profiles_university_idx on public.profiles (university_id);

do $$
begin
  if not exists (select 1 from public.redemptions group by coupon_id having count(*) > 1) then
    create unique index if not exists redemptions_coupon_uidx on public.redemptions (coupon_id);
  end if;
  if not exists (select 1 from public.coupons group by code having count(*) > 1) then
    create unique index if not exists coupons_code_uidx on public.coupons (code);
  end if;
end $$;

create or replace function campus_private.can_review_partnership(p_offer uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.offers o
    join public.offer_universities ou on ou.offer_id = o.id
    where o.id = p_offer
      and o.deal_type = 'campus_partnership'
      and o.status <> 'draft'
      and ou.university_id = campus_private.school_admin_id()
  );
$$;

create or replace function campus_private.offer_is_public(p_offer uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.offers o
    where o.id = p_offer
      and o.status = 'published'
      and (o.merchant_id is null or campus_private.merchant_is_approved(o.merchant_id))
  );
$$;

create or replace function campus_private.campus_item_school(p_item uuid)
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select i.university_id from public.campus_explore_items i where i.id = p_item;
$$;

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
      and (
        s.submitter_id = (select auth.uid())
        or campus_private.is_super_admin()
        or (s.info_scope = 'campus' and s.university_id = campus_private.school_admin_id())
      )
  );
$$;

create or replace function campus_private.owns_coupon(p_coupon uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.coupons c where c.id = p_coupon and c.user_id = (select auth.uid())
  );
$$;

create or replace function campus_private.holds_coupon_for(p_offer uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.coupons c where c.offer_id = p_offer and c.user_id = (select auth.uid())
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
      and (
        exists (
          select 1 from public.student_verifications v
          where v.document_path = p_name
            and v.user_id::text = split_part(p_name, '/', 1)
            and v.university_id = campus_private.school_admin_id()
        )
        or exists (
          select 1 from public.campus_resource_submissions s
          where s.proof_path = p_name
            and s.submitter_id::text = split_part(p_name, '/', 1)
            and s.info_scope = 'campus'
            and s.university_id = campus_private.school_admin_id()
        )
        or exists (
          select 1 from public.campus_resource_reports r
          join public.campus_explore_items i on i.id = r.item_id
          where r.proof_path = p_name
            and r.reporter_id::text = split_part(p_name, '/', 1)
            and i.university_id = campus_private.school_admin_id()
        )
      )
    );
$$;

-- ---------------------------------------------------------------------------
-- 3. Guard triggers
-- ---------------------------------------------------------------------------

create or replace function public.guard_profile_insert()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_meta jsonb;
  v_school text;
begin
  -- New sign-ups always start as an unverified student (or a pending merchant).
  if session_user in ('supabase_auth_admin', 'authenticator') or auth.uid() is not null then
    select u.raw_user_meta_data into v_meta from auth.users u where u.id = new.id;
    new.role := 'student';
    new.student_status := 'unverified';
    v_school := v_meta ->> 'university_id';
    if new.university_id is null and v_school ~* '^[0-9a-f-]{36}$'
       and exists (select 1 from public.universities s where s.id = v_school::uuid and s.is_active) then
      new.university_id := v_school::uuid;
    end if;
    if v_meta ->> 'intended_role' = 'merchant' and length(trim(coalesce(v_meta ->> 'merchant_name', ''))) > 0 then
      new.role := 'merchant';
      new.university_id := null;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists zz_profiles_guard_insert on public.profiles;
create trigger zz_profiles_guard_insert
  before insert on public.profiles
  for each row execute function public.guard_profile_insert();

create or replace function public.create_signup_merchant_application()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_meta jsonb;
  v_merchant uuid;
  v_name text;
  v_desc text;
  v_category uuid;
begin
  if new.role <> 'merchant' then
    return new;
  end if;
  select u.raw_user_meta_data into v_meta from auth.users u where u.id = new.id;
  v_name := left(trim(coalesce(v_meta ->> 'merchant_name', '')), 80);
  if v_name = '' or exists (select 1 from public.merchants m where m.owner_id = new.id) then
    return new;
  end if;
  v_desc := left(trim(coalesce(v_meta ->> 'merchant_description', '')), 1000);
  if coalesce(v_meta ->> 'merchant_category_id', '') ~* '^[0-9a-f-]{36}$' then
    select c.id into v_category from public.categories c where c.id = (v_meta ->> 'merchant_category_id')::uuid;
  end if;

  perform campus_private.begin_workflow();
  insert into public.merchants (owner_id, name, slug, category_id, short_description, description, address, city, status)
  values (
    new.id, v_name, 'shop-' || left(new.id::text, 8), v_category,
    left(v_desc, 80), v_desc, left(trim(coalesce(v_meta ->> 'merchant_address', '')), 200), '', 'pending'
  )
  returning id into v_merchant;
  insert into public.merchant_applications (merchant_id, owner_id, contact_name, contact_phone, application_note)
  values (
    v_merchant, new.id,
    left(trim(coalesce(v_meta ->> 'contact_name', '')), 60),
    left(trim(coalesce(v_meta ->> 'contact_phone', '')), 40),
    left(trim(coalesce(v_meta ->> 'application_note', '')), 1000)
  );
  perform campus_private.end_workflow();
  return new;
end;
$$;

drop trigger if exists profiles_signup_merchant on public.profiles;
create trigger profiles_signup_merchant
  after insert on public.profiles
  for each row execute function public.create_signup_merchant_application();

create or replace function public.guard_profile_write()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  new.updated_at := now();
  if current_user not in ('authenticated', 'anon') then
    return new;
  end if;
  if new.id is distinct from old.id or new.id is distinct from auth.uid() then
    raise exception 'cannot edit another profile';
  end if;
  if new.role is distinct from old.role or new.student_status is distinct from old.student_status then
    raise exception 'cannot change role or verification status';
  end if;
  if new.university_id is distinct from old.university_id then
    if old.role <> 'student' then
      raise exception 'cannot change the assigned school';
    end if;
    if old.student_status in ('verified', 'pending') then
      raise exception 'verified or pending students cannot change school';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_admin_school_guard on public.profiles;

create or replace function public.guard_student_verification_write()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  new.updated_at := now();
  if current_user not in ('authenticated', 'anon') then
    return new;
  end if;
  if campus_private.my_role() is distinct from 'student' then
    raise exception 'only students can submit verification';
  end if;
  if new.user_id is distinct from auth.uid() then
    raise exception 'cannot edit another student verification';
  end if;
  if new.status is distinct from 'pending' then
    raise exception 'students can only submit pending verifications';
  end if;
  if coalesce(new.document_path, '') = '' or split_part(new.document_path, '/', 1) <> auth.uid()::text then
    raise exception 'a private proof document is required';
  end if;
  if length(trim(coalesce(new.student_id_number, ''))) = 0 then
    raise exception 'student id is required';
  end if;
  if not exists (select 1 from public.universities s where s.id = new.university_id and s.is_active) then
    raise exception 'invalid school';
  end if;
  if tg_op = 'INSERT' then
    if exists (select 1 from public.student_verifications v where v.user_id = auth.uid()) then
      raise exception 'verification already exists';
    end if;
    if exists (select 1 from public.profiles p where p.id = auth.uid() and p.student_status = 'verified') then
      raise exception 'student is already verified';
    end if;
  else
    if old.user_id is distinct from auth.uid() then
      raise exception 'cannot edit another student verification';
    end if;
    if old.status = 'verified' then
      raise exception 'verified applications cannot be changed by the student';
    end if;
    if old.status = 'pending' and new.university_id is distinct from old.university_id then
      raise exception 'verified or pending students cannot change school';
    end if;
  end if;
  new.reviewed_by := null;
  new.reviewed_at := null;
  new.review_note := '';
  return new;
end;
$$;

create or replace function public.sync_student_status_from_verification()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.profiles
  set student_status = new.status::public.student_verification_status,
      university_id = coalesce(new.university_id, university_id),
      updated_at = now()
  where id = new.user_id
    and role = 'student';
  return new;
end;
$$;

create or replace function public.guard_merchant_write()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  new.updated_at := now();
  if current_user not in ('authenticated', 'anon') or campus_private.is_super_admin() then
    return new;
  end if;
  if tg_op = 'INSERT' then
    raise exception 'merchant applications are created through sign-up';
  end if;
  if new.owner_id is distinct from old.owner_id
     or new.status is distinct from old.status
     or new.featured is distinct from old.featured
     or new.slug is distinct from old.slug then
    raise exception 'only a super admin can change merchant status';
  end if;
  return new;
end;
$$;

drop trigger if exists merchants_guard_write on public.merchants;
create trigger merchants_guard_write
  before insert or update on public.merchants
  for each row execute function public.guard_merchant_write();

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
  if new.source_type = 'merchant' and new.status = 'published'
     and (tg_op = 'INSERT' or old.status is distinct from 'published') then
    raise exception 'merchant offers must be published through review';
  end if;
  return new;
end;
$$;

drop trigger if exists offers_guard_write on public.offers;
create trigger offers_guard_write
  before insert or update on public.offers
  for each row execute function public.guard_offer_write();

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
  if tg_table_name = 'campus_resource_reports' then
    if campus_private.can_manage_school(campus_private.campus_item_school(old.item_id))
       and new.item_id = old.item_id and new.reporter_id = old.reporter_id then
      return new;
    end if;
  end if;
  raise exception 'only admins can update reports';
end;
$$;

drop trigger if exists profiles_guard_write on public.profiles;
create trigger profiles_guard_write
  before update on public.profiles
  for each row execute function public.guard_profile_write();

drop trigger if exists student_verifications_guard_write on public.student_verifications;
create trigger student_verifications_guard_write
  before insert or update on public.student_verifications
  for each row execute function public.guard_student_verification_write();

drop trigger if exists student_verifications_sync_profile on public.student_verifications;
create trigger student_verifications_sync_profile
  after insert or update of status, university_id on public.student_verifications
  for each row execute function public.sync_student_status_from_verification();

drop trigger if exists campus_resource_reports_guard on public.campus_resource_reports;
create trigger campus_resource_reports_guard
  before update on public.campus_resource_reports
  for each row execute function public.guard_report_update();

drop trigger if exists reports_guard on public.reports;
create trigger reports_guard
  before update on public.reports
  for each row execute function public.guard_report_update();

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
  if campus_private.my_role() is distinct from 'admin' then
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

create or replace function public.admin_sync_student_status(p_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v public.student_verifications%rowtype;
begin
  select * into v from public.student_verifications where id = p_id;
  if not found or not campus_private.can_manage_school(v.university_id) then
    raise exception 'not allowed';
  end if;
  if exists (
    select 1 from public.student_verifications o where o.user_id = v.user_id and o.created_at > v.created_at
  ) then
    raise exception 'a newer verification exists';
  end if;
  update public.profiles
  set student_status = v.status, university_id = v.university_id, updated_at = now()
  where id = v.user_id and role = 'student';
  perform campus_private.audit('sync_student_verification_status', 'student_verification', v.id,
    jsonb_build_object('user_id', v.user_id, 'status', v.status));
  return v.id;
end;
$$;

create or replace function public.admin_review_merchant(p_id uuid, p_status text, p_note text default '')
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v public.merchants%rowtype;
  v_note text := trim(coalesce(p_note, ''));
begin
  if not campus_private.is_super_admin() then
    raise exception 'super admin only';
  end if;
  if p_status not in ('approved', 'rejected', 'suspended') then
    raise exception 'invalid merchant status';
  end if;
  if p_status = 'rejected' and v_note = '' then
    raise exception 'a note is required';
  end if;
  select * into v from public.merchants where id = p_id for update;
  if not found then
    raise exception 'merchant not found';
  end if;

  perform campus_private.begin_workflow();
  update public.merchants set status = p_status::public.merchant_status, updated_at = now() where id = v.id;
  if p_status = 'approved' then
    update public.profiles set role = 'merchant', updated_at = now()
    where id = v.owner_id and role = 'student';
  end if;
  perform campus_private.end_workflow();

  insert into public.merchant_applications (merchant_id, owner_id, review_note, reviewed_by, reviewed_at)
  values (v.id, v.owner_id, v_note, auth.uid(), now())
  on conflict (merchant_id) do update
  set review_note = excluded.review_note, reviewed_by = excluded.reviewed_by,
      reviewed_at = excluded.reviewed_at, updated_at = now();

  perform campus_private.audit('set_merchant_status', 'merchant', v.id,
    jsonb_build_object('status', p_status, 'name', v.name, 'note', v_note));
  perform campus_private.notify(
    v.owner_id, 'merchant_' || p_status,
    case p_status when 'approved' then '商家合作資格已通過' when 'rejected' then '商家合作申請未通過' else '商家合作資格已暫停' end,
    case p_status when 'approved' then 'Merchant application approved' when 'rejected' then 'Merchant application rejected' else 'Merchant suspended' end,
    coalesce(nullif(v_note, ''), case when p_status = 'approved' then '你現在可以建立優惠活動。' else '請洽平台管理員。' end),
    coalesce(nullif(v_note, ''), case when p_status = 'approved' then 'You can now create offers.' else 'Please contact the platform.' end),
    '/merchant'
  );
  return v.id;
end;
$$;

create or replace function public.resubmit_merchant_application(
  p_merchant_id uuid, p_contact_name text, p_contact_phone text, p_note text
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v public.merchants%rowtype;
begin
  select * into v from public.merchants where id = p_merchant_id for update;
  if not found or v.owner_id is distinct from auth.uid() then
    raise exception 'merchant not found';
  end if;
  if v.status not in ('rejected', 'draft', 'pending') then
    raise exception 'this application cannot be resubmitted';
  end if;
  perform campus_private.begin_workflow();
  update public.merchants set status = 'pending', updated_at = now() where id = v.id;
  perform campus_private.end_workflow();
  insert into public.merchant_applications (merchant_id, owner_id, contact_name, contact_phone, application_note)
  values (v.id, v.owner_id, left(trim(coalesce(p_contact_name, '')), 60),
          left(trim(coalesce(p_contact_phone, '')), 40), left(trim(coalesce(p_note, '')), 1000))
  on conflict (merchant_id) do update
  set contact_name = excluded.contact_name, contact_phone = excluded.contact_phone,
      application_note = excluded.application_note, review_note = '', reviewed_by = null,
      reviewed_at = null, updated_at = now();
  return v.id;
end;
$$;

create or replace function public.submit_school_admin_application(
  p_university_id uuid, p_applicant_name text, p_unit_title text, p_contact text, p_note text
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
begin
  if auth.uid() is null then
    raise exception 'NOT_AUTHENTICATED';
  end if;
  if campus_private.my_role() is distinct from 'student' then
    raise exception 'only member accounts can apply';
  end if;
  if not exists (select 1 from public.universities s where s.id = p_university_id and s.is_active) then
    raise exception 'invalid school';
  end if;
  if trim(coalesce(p_applicant_name, '')) = '' or trim(coalesce(p_unit_title, '')) = '' or trim(coalesce(p_contact, '')) = '' then
    raise exception 'missing application fields';
  end if;
  if exists (select 1 from public.school_admin_applications a where a.user_id = auth.uid() and a.status = 'pending') then
    raise exception 'application already pending';
  end if;
  insert into public.school_admin_applications (user_id, university_id, applicant_name, unit_title, contact, note)
  values (auth.uid(), p_university_id, left(trim(p_applicant_name), 60), left(trim(p_unit_title), 100),
          left(trim(p_contact), 120), left(trim(coalesce(p_note, '')), 1000))
  returning id into v_id;
  return v_id;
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
    set role = 'admin', university_id = v.university_id, updated_at = now()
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
    if v.role <> 'admin' or v.university_id is null then
      raise exception 'user is not a school admin';
    end if;
    update public.profiles set role = 'student', updated_at = now() where id = v.id;
  else
    if v.role = 'merchant' or (v.role = 'admin' and v.university_id is null) then
      raise exception 'this account cannot become a school admin';
    end if;
    if not exists (select 1 from public.universities s where s.id = p_university_id and s.is_active) then
      raise exception 'invalid school';
    end if;
    update public.profiles set role = 'admin', university_id = p_university_id, updated_at = now() where id = v.id;
  end if;
  perform campus_private.end_workflow();
  perform campus_private.audit('set_school_admin', 'profile', v.id,
    jsonb_build_object('university_id', p_university_id));
  return v.id;
end;
$$;

create or replace function public.save_merchant_offer(
  p_offer_id uuid,
  p_payload jsonb,
  p_university_ids uuid[],
  p_submit boolean default true
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_merchant public.merchants%rowtype;
  v_offer public.offers%rowtype;
  v_id uuid := p_offer_id;
  v_type text := coalesce(p_payload ->> 'deal_type', 'merchant_deal');
  v_title text := left(trim(coalesce(p_payload ->> 'title', '')), 120);
  v_discount text := left(trim(coalesce(p_payload ->> 'discount_label', '')), 60);
  v_desc text := left(trim(coalesce(p_payload ->> 'description', '')), 2000);
  v_unit text := left(trim(coalesce(p_payload ->> 'partnership_unit', '')), 120);
  v_category uuid := nullif(p_payload ->> 'category_id', '')::uuid;
  v_starts timestamptz := nullif(p_payload ->> 'starts_at', '')::timestamptz;
  v_ends timestamptz := nullif(p_payload ->> 'ends_at', '')::timestamptz;
  v_stock int := coalesce(nullif(p_payload ->> 'stock_total', '')::int, 0);
  v_terms text[];
  v_schools uuid[];
  v_status public.offer_status;
  v_claimed int := 0;
  v_eligibility text;
begin
  if campus_private.my_role() is distinct from 'merchant' then
    raise exception 'merchant only';
  end if;
  if v_type not in ('merchant_deal', 'campus_partnership') then
    raise exception 'invalid deal type';
  end if;

  if v_id is not null then
    select * into v_offer from public.offers where id = v_id for update;
    if not found or v_offer.source_type <> 'merchant' then
      raise exception 'offer not found';
    end if;
    select * into v_merchant from public.merchants where id = v_offer.merchant_id;
    if v_merchant.owner_id is distinct from auth.uid() then
      raise exception 'NOT_MERCHANT_OWNER';
    end if;
    v_claimed := v_offer.claim_count;
  else
    select * into v_merchant from public.merchants
    where owner_id = auth.uid() and status = 'approved'
    order by created_at desc limit 1;
  end if;
  if v_merchant.id is null or v_merchant.status <> 'approved' then
    raise exception 'MERCHANT_NOT_APPROVED';
  end if;

  if v_title = '' or v_discount = '' or v_desc = '' or v_category is null then
    raise exception 'missing offer fields';
  end if;
  if v_starts is null or v_ends is null or v_ends <= v_starts then
    raise exception 'invalid offer period';
  end if;
  if v_stock <= 0 or v_stock < v_claimed then
    raise exception 'invalid stock';
  end if;

  select coalesce(array_agg(distinct s.id), '{}') into v_schools
  from public.universities s
  where s.id = any (coalesce(p_university_ids, '{}')) and s.is_active;
  if coalesce(array_length(p_university_ids, 1), 0) > 0 and coalesce(array_length(v_schools, 1), 0) = 0 then
    raise exception 'invalid school';
  end if;
  if v_type = 'campus_partnership' then
    if coalesce(array_length(v_schools, 1), 0) = 0 then
      raise exception 'campus partnership needs a school';
    end if;
    if v_unit = '' then
      raise exception 'campus partnership needs a partner unit';
    end if;
  else
    v_unit := '';
  end if;

  select coalesce(array_agg(left(trim(t), 200)), '{}') into v_terms
  from jsonb_array_elements_text(coalesce(p_payload -> 'terms', '[]'::jsonb)) t
  where trim(t) <> '';

  v_status := case when p_submit then 'pending_review'::public.offer_status else 'draft'::public.offer_status end;
  v_eligibility := case
    when coalesce(array_length(v_schools, 1), 0) = 0 then '已完成學生驗證的大學生'
    else '指定學校且已完成學生驗證的學生'
  end;

  perform campus_private.begin_workflow();
  if v_id is null then
    insert into public.offers (
      merchant_id, category_id, slug, title, subtitle, description, discount_label, terms,
      starts_at, ends_at, stock_total, stock_remaining, claim_count, status,
      source_type, redemption_type, eligibility, how_to_use, created_by, provider_name,
      deal_type, partnership_unit, submitted_at
    ) values (
      v_merchant.id, v_category, 'deal-' || left(replace(gen_random_uuid()::text, '-', ''), 12),
      v_title, v_merchant.name, v_desc, v_discount, v_terms,
      v_starts, v_ends, v_stock, v_stock, 0, v_status,
      'merchant', 'platform_coupon', v_eligibility, '領券後向店員出示核銷碼', auth.uid(), v_merchant.name,
      v_type, v_unit, case when p_submit then now() end
    )
    returning id into v_id;
  else
    update public.offers
    set category_id = v_category, title = v_title, description = v_desc, discount_label = v_discount,
        terms = v_terms, starts_at = v_starts, ends_at = v_ends, stock_total = v_stock,
        stock_remaining = v_stock - v_claimed, status = v_status, eligibility = v_eligibility,
        deal_type = v_type, partnership_unit = v_unit,
        submitted_at = case when p_submit then now() else null end, updated_at = now()
    where id = v_id;
    delete from public.offer_universities where offer_id = v_id;
  end if;

  insert into public.offer_universities (offer_id, university_id, review_status)
  select v_id, s, case when v_type = 'campus_partnership' then 'pending' else 'approved' end
  from unnest(v_schools) s;
  perform campus_private.end_workflow();

  perform campus_private.audit(case when p_submit then 'submit_merchant_offer' else 'save_merchant_offer_draft' end,
    'offer', v_id, jsonb_build_object('title', v_title, 'deal_type', v_type));
  return v_id;
end;
$$;

create or replace function public.archive_merchant_offer(p_offer_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
begin
  if not campus_private.owns_offer(p_offer_id) then
    raise exception 'NOT_MERCHANT_OWNER';
  end if;
  perform campus_private.begin_workflow();
  update public.offers set status = 'archived', updated_at = now()
  where id = p_offer_id and source_type = 'merchant';
  perform campus_private.end_workflow();
  perform campus_private.audit('archive_merchant_offer', 'offer', p_offer_id, '{}'::jsonb);
  return p_offer_id;
end;
$$;

create or replace function public.review_merchant_deal(p_offer_id uuid, p_decision text, p_note text default '')
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v public.offers%rowtype;
  v_owner uuid;
  v_note text := trim(coalesce(p_note, ''));
begin
  if not campus_private.is_super_admin() then
    raise exception 'super admin only';
  end if;
  if p_decision not in ('approved', 'rejected', 'archived') then
    raise exception 'invalid decision';
  end if;
  if p_decision = 'rejected' and v_note = '' then
    raise exception 'a note is required';
  end if;
  select * into v from public.offers where id = p_offer_id for update;
  if not found or v.source_type <> 'merchant' then
    raise exception 'offer not found';
  end if;
  if p_decision <> 'archived' then
    if v.deal_type <> 'merchant_deal' then
      raise exception 'campus partnerships are reviewed per school';
    end if;
    if v.status <> 'pending_review' then
      raise exception 'offer is not pending review';
    end if;
  end if;
  if p_decision = 'approved' and not campus_private.merchant_is_approved(v.merchant_id) then
    raise exception 'MERCHANT_NOT_APPROVED';
  end if;

  perform campus_private.begin_workflow();
  update public.offers
  set status = case p_decision
        when 'approved' then 'published'::public.offer_status
        when 'rejected' then 'rejected'::public.offer_status
        else 'archived'::public.offer_status end,
      last_verified_at = case when p_decision = 'approved' then now() else last_verified_at end,
      updated_at = now()
  where id = v.id;
  perform campus_private.end_workflow();

  insert into public.offer_reviews (offer_id, reviewer_id, decision, note)
  values (v.id, auth.uid(), p_decision, v_note);
  perform campus_private.audit('review_merchant_deal', 'offer', v.id,
    jsonb_build_object('decision', p_decision, 'title', v.title, 'note', v_note));
  select owner_id into v_owner from public.merchants where id = v.merchant_id;
  perform campus_private.notify(
    v_owner, 'offer_' || p_decision,
    case p_decision when 'approved' then '優惠已通過上架' when 'rejected' then '優惠未通過審核' else '優惠已下架' end,
    case p_decision when 'approved' then 'Offer published' when 'rejected' then 'Offer rejected' else 'Offer archived' end,
    v.title || case when v_note <> '' then '：' || v_note else '' end,
    v.title || case when v_note <> '' then ': ' || v_note else '' end,
    '/merchant/offers'
  );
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
  if campus_private.my_role() is distinct from 'admin' then
    raise exception 'admin only';
  end if;
  if not campus_private.can_manage_school(p_university_id) then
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

drop function if exists public.admin_set_merchant_status(uuid, text);
drop function if exists public.admin_set_partner_offer_status(uuid, text);

-- ---------------------------------------------------------------------------
-- 5. Claim and redeem
-- ---------------------------------------------------------------------------

drop function if exists public.claim_coupon(uuid);
create function public.claim_coupon(p_offer_id uuid)
returns public.coupons
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_profile public.profiles%rowtype;
  v_offer public.offers%rowtype;
  v_coupon public.coupons%rowtype;
  v_school uuid;
  v_code text;
begin
  if v_uid is null then
    raise exception 'NOT_AUTHENTICATED';
  end if;

  select * into v_profile from public.profiles where id = v_uid for update;
  if v_profile.id is null or v_profile.role <> 'student' or v_profile.student_status <> 'verified' then
    raise exception 'STUDENT_NOT_VERIFIED';
  end if;

  select * into v_offer from public.offers where id = p_offer_id for update;
  if v_offer.id is null or v_offer.status <> 'published'
     or v_offer.source_type <> 'merchant' or v_offer.redemption_type <> 'platform_coupon'
     or not campus_private.merchant_is_approved(v_offer.merchant_id) then
    raise exception 'OFFER_UNAVAILABLE';
  end if;
  if v_offer.ends_at is null or v_offer.ends_at < now() or v_offer.starts_at > now() then
    raise exception 'OFFER_NOT_IN_PERIOD';
  end if;

  select v.university_id into v_school
  from public.student_verifications v
  where v.user_id = v_uid and v.status = 'verified'
  order by v.created_at desc limit 1;
  v_school := coalesce(v_school, v_profile.university_id);

  if v_offer.deal_type = 'campus_partnership' then
    if not exists (
      select 1 from public.offer_universities ou
      where ou.offer_id = v_offer.id and ou.university_id = v_school and ou.review_status = 'approved'
    ) then
      raise exception 'SCHOOL_NOT_ELIGIBLE';
    end if;
  elsif exists (select 1 from public.offer_universities ou where ou.offer_id = v_offer.id)
    and not exists (
      select 1 from public.offer_universities ou where ou.offer_id = v_offer.id and ou.university_id = v_school
    ) then
    raise exception 'SCHOOL_NOT_ELIGIBLE';
  end if;

  if exists (
    select 1 from public.coupons c
    where c.offer_id = p_offer_id and c.user_id = v_uid and c.status in ('claimed', 'used')
  ) then
    raise exception 'ALREADY_CLAIMED';
  end if;
  if v_offer.stock_remaining <= 0 then
    raise exception 'OUT_OF_STOCK';
  end if;

  v_code := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10));

  perform campus_private.begin_workflow();
  insert into public.coupons (offer_id, user_id, code, status, expires_at)
  values (p_offer_id, v_uid, v_code, 'claimed', v_offer.ends_at)
  returning * into v_coupon;
  update public.offers
  set stock_remaining = stock_remaining - 1, claim_count = claim_count + 1
  where id = p_offer_id;
  perform campus_private.end_workflow();

  return v_coupon;
end;
$$;

create or replace function public.preview_coupon(p_code text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_coupon public.coupons%rowtype;
  v_offer public.offers%rowtype;
  v_merchant public.merchants%rowtype;
begin
  if auth.uid() is null then
    raise exception 'NOT_AUTHENTICATED';
  end if;
  select * into v_coupon from public.coupons where code = upper(trim(coalesce(p_code, '')));
  if v_coupon.id is null then
    raise exception 'COUPON_NOT_FOUND';
  end if;
  select * into v_offer from public.offers where id = v_coupon.offer_id;
  select * into v_merchant from public.merchants where id = v_offer.merchant_id;
  if v_merchant.id is null or v_merchant.owner_id is distinct from auth.uid() then
    raise exception 'NOT_MERCHANT_OWNER';
  end if;
  if v_merchant.status <> 'approved' then
    raise exception 'MERCHANT_NOT_APPROVED';
  end if;
  if v_coupon.status <> 'claimed' then
    raise exception 'COUPON_NOT_CLAIMABLE';
  end if;
  if v_coupon.expires_at < now() then
    raise exception 'COUPON_EXPIRED';
  end if;
  return jsonb_build_object(
    'code', v_coupon.code, 'title', v_offer.title,
    'discount_label', v_offer.discount_label, 'expires_at', v_coupon.expires_at
  );
end;
$$;

drop function if exists public.redeem_coupon(text);
create function public.redeem_coupon(p_code text)
returns public.redemptions
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_coupon public.coupons%rowtype;
  v_offer public.offers%rowtype;
  v_merchant public.merchants%rowtype;
  v_redemption public.redemptions%rowtype;
begin
  if v_uid is null then
    raise exception 'NOT_AUTHENTICATED';
  end if;

  select * into v_coupon from public.coupons where code = upper(trim(coalesce(p_code, ''))) for update;
  if v_coupon.id is null then
    raise exception 'COUPON_NOT_FOUND';
  end if;

  select * into v_offer from public.offers where id = v_coupon.offer_id;
  select * into v_merchant from public.merchants where id = v_offer.merchant_id;
  if v_merchant.id is null or v_merchant.owner_id is distinct from v_uid then
    raise exception 'NOT_MERCHANT_OWNER';
  end if;
  if v_merchant.status <> 'approved' then
    raise exception 'MERCHANT_NOT_APPROVED';
  end if;
  if v_coupon.status <> 'claimed' or exists (select 1 from public.redemptions r where r.coupon_id = v_coupon.id) then
    raise exception 'COUPON_NOT_CLAIMABLE';
  end if;
  if v_coupon.expires_at < now() then
    raise exception 'COUPON_EXPIRED';
  end if;

  perform campus_private.begin_workflow();
  update public.coupons set status = 'used', used_at = now() where id = v_coupon.id;
  insert into public.redemptions (coupon_id, merchant_id, redeemed_by)
  values (v_coupon.id, v_merchant.id, v_uid)
  returning * into v_redemption;
  perform campus_private.end_workflow();

  perform campus_private.notify(
    v_coupon.user_id, 'coupon_redeemed', '優惠券已使用', 'Coupon redeemed',
    '「' || v_offer.title || '」已完成核銷。',
    'Your coupon for "' || v_offer.title || '" was redeemed.',
    '/student/coupons?view=used'
  );
  return v_redemption;
end;
$$;

drop function if exists public.track_offer_external_click(uuid, text);
create function public.track_offer_external_click(p_offer_id uuid, p_referrer text default '')
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not campus_private.offer_is_public(p_offer_id) then
    return;
  end if;
  insert into public.offer_external_clicks (offer_id, clicked_by, referrer)
  values (p_offer_id, auth.uid(), left(coalesce(p_referrer, ''), 200));
  update public.offers
  set external_click_count = coalesce(external_click_count, 0) + 1
  where id = p_offer_id;
end;
$$;
revoke all on function public.track_offer_external_click(uuid, text) from public;
grant execute on function public.track_offer_external_click(uuid, text) to anon, authenticated;

-- Keep school admins from merging a campus submission into another school's
-- item or into a site-wide offer.
create or replace function campus_private.guard_submission_review_scope()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_school uuid := campus_private.school_admin_id();
begin
  if v_school is null then
    return new;
  end if;
  if new.info_scope <> 'campus' or new.university_id is distinct from v_school then
    raise exception 'school admins can only review their own school';
  end if;
  if new.published_offer_id is not null and new.published_offer_id is distinct from old.published_offer_id then
    raise exception 'school admins cannot publish site-wide offers';
  end if;
  if new.published_item_id is not null
     and campus_private.campus_item_school(new.published_item_id) is distinct from v_school then
    raise exception 'school admins can only review their own school';
  end if;
  return new;
end;
$$;

drop trigger if exists campus_submissions_review_scope on public.campus_resource_submissions;
create trigger campus_submissions_review_scope
  before update on public.campus_resource_submissions
  for each row execute function campus_private.guard_submission_review_scope();

create or replace function campus_private.guard_campus_item_scope()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_school uuid := campus_private.school_admin_id();
begin
  if v_school is not null and (new.university_id is distinct from v_school
     or (tg_op = 'UPDATE' and old.university_id is distinct from v_school)) then
    raise exception 'school admins can only manage their own school';
  end if;
  return new;
end;
$$;

drop trigger if exists campus_items_scope_guard on public.campus_explore_items;
create trigger campus_items_scope_guard
  before insert or update on public.campus_explore_items
  for each row execute function campus_private.guard_campus_item_scope();

create or replace function campus_private.guard_offer_scope()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' and (to_jsonb(new) - 'external_click_count' - 'updated_at') = (to_jsonb(old) - 'external_click_count' - 'updated_at') then
    return new;
  end if;
  if campus_private.school_admin_id() is not null
     and coalesce(current_setting('campus_deal.workflow', true), '') <> 'on' then
    raise exception 'school admins cannot change site-wide offers';
  end if;
  if tg_op = 'UPDATE' and old.source_type = 'merchant' and auth.uid() is not null
     and coalesce(current_setting('campus_deal.workflow', true), '') <> 'on'
     and (new.status = 'published' and old.status <> 'published'
          or new.contribution_origin is distinct from old.contribution_origin) then
    raise exception 'merchant offers must be published through review';
  end if;
  return new;
end;
$$;

drop trigger if exists offers_scope_guard on public.offers;
create trigger offers_scope_guard
  before insert or update on public.offers
  for each row execute function campus_private.guard_offer_scope();

-- ---------------------------------------------------------------------------
-- 6. Row level security
-- ---------------------------------------------------------------------------

do $$
declare
  r record;
  t text;
begin
  foreach t in array array[
    'profiles', 'student_verifications', 'merchants', 'merchant_applications', 'offers',
    'offer_universities', 'offer_reviews', 'coupons', 'redemptions', 'favorites',
    'campus_resource_favorites', 'notifications', 'audit_logs', 'reports',
    'campus_resource_reports', 'campus_resource_submissions', 'submission_reviews',
    'campus_explore_items', 'school_admin_applications', 'brands', 'announcements',
    'offer_verification_logs', 'offer_external_clicks', 'universities', 'categories',
    'campus_explore_categories', 'campus_explore_subcategories', 'campus_explore_areas'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    for r in select policyname from pg_policies where schemaname = 'public' and tablename = t loop
      execute format('drop policy %I on public.%I', r.policyname, t);
    end loop;
    execute format('revoke all on table public.%I from anon, authenticated', t);
    execute format('grant select, insert, update, delete on table public.%I to service_role', t);
  end loop;
end $$;

-- profiles
grant select, update on public.profiles to authenticated;
create policy profiles_select on public.profiles for select to authenticated using (
  id = (select auth.uid())
  or (select campus_private.is_super_admin())
  or (role = 'student' and university_id = (select campus_private.school_admin_id()))
);
create policy profiles_update_own on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- student verifications
grant select, insert, update on public.student_verifications to authenticated;
create policy student_verifications_select on public.student_verifications for select to authenticated using (
  user_id = (select auth.uid()) or campus_private.can_manage_school(university_id)
);
create policy student_verifications_insert on public.student_verifications for insert to authenticated
  with check (user_id = (select auth.uid()) and (select campus_private.my_role()) = 'student');
create policy student_verifications_update on public.student_verifications for update to authenticated
  using (user_id = (select auth.uid()) and status <> 'verified')
  with check (user_id = (select auth.uid()) and status = 'pending');

-- merchants
grant select on public.merchants to anon, authenticated;
grant update (name, address, city, description, short_description, category_id, cover_tone) on public.merchants to authenticated;
create policy merchants_public_select on public.merchants for select to anon, authenticated
  using (status = 'approved');
create policy merchants_private_select on public.merchants for select to authenticated using (
  owner_id = (select auth.uid()) or (select campus_private.is_super_admin())
);
create policy merchants_update on public.merchants for update to authenticated
  using (owner_id = (select auth.uid()) or (select campus_private.is_super_admin()))
  with check (owner_id = (select auth.uid()) or (select campus_private.is_super_admin()));

grant select on public.merchant_applications to authenticated;
create policy merchant_applications_select on public.merchant_applications for select to authenticated using (
  owner_id = (select auth.uid()) or (select campus_private.is_super_admin())
);

grant select on public.school_admin_applications to authenticated;
create policy school_admin_applications_select on public.school_admin_applications for select to authenticated using (
  user_id = (select auth.uid()) or (select campus_private.is_super_admin())
);

-- offers
grant select on public.offers to anon, authenticated;
grant insert, update on public.offers to authenticated;
create policy offers_public_select on public.offers for select to anon, authenticated using (
  status = 'published' and (merchant_id is null or campus_private.merchant_is_approved(merchant_id))
);
create policy offers_private_select on public.offers for select to authenticated using (
  (select campus_private.is_super_admin())
  or (merchant_id is not null and campus_private.owns_merchant(merchant_id))
  or (deal_type = 'campus_partnership' and campus_private.can_review_partnership(id))
  or campus_private.holds_coupon_for(id)
);
create policy offers_super_insert on public.offers for insert to authenticated
  with check ((select campus_private.is_super_admin()) and source_type = 'admin_curated');
create policy offers_super_update on public.offers for update to authenticated
  using ((select campus_private.is_super_admin()))
  with check ((select campus_private.is_super_admin()));

grant select on public.offer_universities to anon, authenticated;
create policy offer_universities_public_select on public.offer_universities for select to anon, authenticated using (
  review_status = 'approved' and campus_private.offer_is_public(offer_id)
);
create policy offer_universities_private_select on public.offer_universities for select to authenticated using (
  (select campus_private.is_super_admin())
  or campus_private.owns_offer(offer_id)
  or (university_id = (select campus_private.school_admin_id()) and campus_private.can_review_partnership(offer_id))
);

grant select on public.offer_reviews to authenticated;
create policy offer_reviews_select on public.offer_reviews for select to authenticated using (
  (select campus_private.is_super_admin())
  or campus_private.owns_offer(offer_id)
  or (university_id is not null and university_id = (select campus_private.school_admin_id()))
);

-- coupons and redemptions
grant select on public.coupons to authenticated;
create policy coupons_select on public.coupons for select to authenticated using (
  user_id = (select auth.uid())
  or campus_private.owns_offer(offer_id)
  or (select campus_private.is_super_admin())
);
grant select on public.redemptions to authenticated;
create policy redemptions_select on public.redemptions for select to authenticated using (
  campus_private.owns_merchant(merchant_id)
  or campus_private.owns_coupon(coupon_id)
  or (select campus_private.is_super_admin())
);

-- favorites
grant select, insert, delete on public.favorites to authenticated;
create policy favorites_select on public.favorites for select to authenticated using (user_id = (select auth.uid()));
create policy favorites_insert on public.favorites for insert to authenticated with check (
  user_id = (select auth.uid()) and (select campus_private.my_role()) = 'student' and campus_private.offer_is_public(offer_id)
);
create policy favorites_delete on public.favorites for delete to authenticated using (user_id = (select auth.uid()));

grant select, insert, delete on public.campus_resource_favorites to authenticated;
create policy campus_favorites_select on public.campus_resource_favorites for select to authenticated using (user_id = (select auth.uid()));
create policy campus_favorites_insert on public.campus_resource_favorites for insert to authenticated with check (
  user_id = (select auth.uid()) and (select campus_private.my_role()) = 'student'
);
create policy campus_favorites_delete on public.campus_resource_favorites for delete to authenticated using (user_id = (select auth.uid()));

-- notifications
grant select on public.notifications to authenticated;
grant update (read_at) on public.notifications to authenticated;
create policy notifications_select on public.notifications for select to authenticated using (user_id = (select auth.uid()));
create policy notifications_update on public.notifications for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- audit logs
grant select, insert on public.audit_logs to authenticated;
create policy audit_logs_select on public.audit_logs for select to authenticated using (
  (select campus_private.is_super_admin())
  or (actor_id = (select auth.uid()) and (select campus_private.my_role()) = 'admin')
);
create policy audit_logs_insert on public.audit_logs for insert to authenticated with check (
  actor_id = (select auth.uid()) and (select campus_private.my_role()) = 'admin'
);

-- reports
grant select, insert, update on public.reports to authenticated;
create policy reports_select on public.reports for select to authenticated using (
  reporter_id = (select auth.uid()) or (select campus_private.is_super_admin())
);
create policy reports_insert on public.reports for insert to authenticated with check (
  reporter_id = (select auth.uid()) and status = 'open' and (select campus_private.my_role()) = 'student'
);
create policy reports_update on public.reports for update to authenticated
  using ((select campus_private.is_super_admin())) with check ((select campus_private.is_super_admin()));

grant select, insert, update on public.campus_resource_reports to authenticated;
create policy campus_reports_select on public.campus_resource_reports for select to authenticated using (
  reporter_id = (select auth.uid()) or campus_private.can_manage_school(campus_private.campus_item_school(item_id))
);
create policy campus_reports_insert on public.campus_resource_reports for insert to authenticated with check (
  reporter_id = (select auth.uid()) and status in ('open', 'pending') and (select campus_private.my_role()) = 'student'
);
create policy campus_reports_update on public.campus_resource_reports for update to authenticated
  using (campus_private.can_manage_school(campus_private.campus_item_school(item_id)))
  with check (campus_private.can_manage_school(campus_private.campus_item_school(item_id)));

-- submissions
grant select, insert, update on public.campus_resource_submissions to authenticated;
create policy submissions_select on public.campus_resource_submissions for select to authenticated using (
  submitter_id = (select auth.uid())
  or (select campus_private.is_super_admin())
  or (info_scope = 'campus' and university_id = (select campus_private.school_admin_id()))
);
create policy submissions_insert on public.campus_resource_submissions for insert to authenticated with check (
  submitter_id = (select auth.uid()) and status in ('draft', 'pending') and (select campus_private.my_role()) = 'student'
);
create policy submissions_student_update on public.campus_resource_submissions for update to authenticated
  using (submitter_id = (select auth.uid()) and status in ('draft', 'pending', 'revision_required', 'rejected'))
  with check (submitter_id = (select auth.uid()) and status in ('draft', 'pending', 'withdrawn'));

grant select on public.submission_reviews to authenticated;
create policy submission_reviews_select on public.submission_reviews for select to authenticated
  using (campus_private.can_see_submission(submission_id));

-- campus benefits
grant select on public.campus_explore_items to anon, authenticated;
grant insert, update on public.campus_explore_items to authenticated;
create policy campus_items_public_select on public.campus_explore_items for select to anon, authenticated
  using (status = 'published');
create policy campus_items_admin_select on public.campus_explore_items for select to authenticated
  using (campus_private.can_manage_school(university_id));
create policy campus_items_admin_insert on public.campus_explore_items for insert to authenticated
  with check (campus_private.can_manage_school(university_id));
create policy campus_items_admin_update on public.campus_explore_items for update to authenticated
  using (campus_private.can_manage_school(university_id))
  with check (campus_private.can_manage_school(university_id));

-- site-wide content
grant select on public.brands, public.announcements to anon, authenticated;
grant insert, update on public.brands, public.announcements to authenticated;
create policy brands_public_select on public.brands for select to anon, authenticated using (is_published);
create policy brands_super_select on public.brands for select to authenticated using ((select campus_private.is_super_admin()));
create policy brands_super_insert on public.brands for insert to authenticated with check ((select campus_private.is_super_admin()));
create policy brands_super_update on public.brands for update to authenticated
  using ((select campus_private.is_super_admin())) with check ((select campus_private.is_super_admin()));
create policy announcements_public_select on public.announcements for select to anon, authenticated using (is_published);
create policy announcements_super_select on public.announcements for select to authenticated using ((select campus_private.is_super_admin()));
create policy announcements_super_insert on public.announcements for insert to authenticated with check ((select campus_private.is_super_admin()));
create policy announcements_super_update on public.announcements for update to authenticated
  using ((select campus_private.is_super_admin())) with check ((select campus_private.is_super_admin()));

grant select, insert on public.offer_verification_logs to authenticated;
create policy offer_logs_super_select on public.offer_verification_logs for select to authenticated using ((select campus_private.is_super_admin()));
create policy offer_logs_super_insert on public.offer_verification_logs for insert to authenticated with check ((select campus_private.is_super_admin()));

grant select on public.offer_external_clicks to authenticated;
create policy offer_clicks_super_select on public.offer_external_clicks for select to authenticated using ((select campus_private.is_super_admin()));

do $$
declare
  t text;
begin
  foreach t in array array['universities', 'categories', 'campus_explore_categories', 'campus_explore_subcategories', 'campus_explore_areas'] loop
    execute format('grant select on public.%I to anon, authenticated', t);
    execute format('grant insert, update on public.%I to authenticated', t);
    execute format('create policy %I on public.%I for select to anon, authenticated using (true)', t || '_public_select', t);
    execute format('create policy %I on public.%I for insert to authenticated with check ((select campus_private.is_super_admin()))', t || '_super_insert', t);
    execute format('create policy %I on public.%I for update to authenticated using ((select campus_private.is_super_admin())) with check ((select campus_private.is_super_admin()))', t || '_super_update', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- 7. Private proof storage
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('student-docs', 'student-docs', false, 5242880, array['image/jpeg', 'image/png', 'image/webp']::text[])
on conflict (id) do update
set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

do $$
declare
  r record;
begin
  for r in
    select policyname from pg_policies
    where schemaname = 'storage' and tablename = 'objects'
      and (coalesce(qual, '') || coalesce(with_check, '')) ~ '(student-docs|submission-proofs)'
  loop
    execute format('drop policy %I on storage.objects', r.policyname);
  end loop;
end $$;

drop policy if exists private_proofs_restrict_select on storage.objects;
create policy private_proofs_restrict_select on storage.objects as restrictive for select to anon, authenticated
  using (
    bucket_id not in ('student-docs', 'submission-proofs')
    or ((select auth.uid()) is not null and campus_private.can_read_proof(name))
  );
drop policy if exists private_proofs_restrict_insert on storage.objects;
create policy private_proofs_restrict_insert on storage.objects as restrictive for insert to anon, authenticated
  with check (
    bucket_id not in ('student-docs', 'submission-proofs')
    or (storage.foldername(name))[1] = (select auth.uid())::text
  );
drop policy if exists private_proofs_restrict_update on storage.objects;
create policy private_proofs_restrict_update on storage.objects as restrictive for update to anon, authenticated
  using (bucket_id not in ('student-docs', 'submission-proofs'))
  with check (bucket_id not in ('student-docs', 'submission-proofs'));
drop policy if exists private_proofs_restrict_delete on storage.objects;
create policy private_proofs_restrict_delete on storage.objects as restrictive for delete to anon, authenticated
  using (
    bucket_id not in ('student-docs', 'submission-proofs')
    or (bucket_id = 'submission-proofs' and (storage.foldername(name))[1] = (select auth.uid())::text)
  );

create policy student_docs_select on storage.objects for select to authenticated
  using (bucket_id = 'student-docs' and campus_private.can_read_proof(name));
create policy student_docs_insert on storage.objects for insert to authenticated
  with check (
    bucket_id = 'student-docs'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and (select campus_private.my_role()) = 'student'
  );

create policy proofs_select on storage.objects for select to authenticated
  using (bucket_id = 'submission-proofs' and campus_private.can_read_proof(name));
create policy proofs_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'submission-proofs' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy proofs_delete on storage.objects for delete to authenticated
  using (bucket_id = 'submission-proofs' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- ---------------------------------------------------------------------------
-- 8. Function privileges
-- ---------------------------------------------------------------------------

revoke all on all functions in schema campus_private from public, anon, authenticated;
grant execute on function
  campus_private.my_role(),
  campus_private.is_super_admin(),
  campus_private.school_admin_id(),
  campus_private.can_manage_school(uuid),
  campus_private.owns_merchant(uuid),
  campus_private.merchant_is_approved(uuid),
  campus_private.owns_offer(uuid),
  campus_private.can_review_partnership(uuid),
  campus_private.offer_is_public(uuid),
  campus_private.campus_item_school(uuid),
  campus_private.can_see_submission(uuid),
  campus_private.owns_coupon(uuid),
  campus_private.holds_coupon_for(uuid),
  campus_private.can_read_proof(text)
to authenticated;
grant execute on function campus_private.merchant_is_approved(uuid), campus_private.offer_is_public(uuid), campus_private.can_read_proof(text) to anon;

do $$
declare
  f text;
begin
  foreach f in array array[
    'public.admin_review_student_verification(uuid, text, text)',
    'public.admin_sync_student_status(uuid)',
    'public.admin_review_merchant(uuid, text, text)',
    'public.resubmit_merchant_application(uuid, text, text, text)',
    'public.submit_school_admin_application(uuid, text, text, text, text)',
    'public.admin_review_school_admin(uuid, text, text)',
    'public.admin_set_school_admin(uuid, uuid)',
    'public.save_merchant_offer(uuid, jsonb, uuid[], boolean)',
    'public.archive_merchant_offer(uuid)',
    'public.review_merchant_deal(uuid, text, text)',
    'public.review_campus_partnership(uuid, uuid, text, text)',
    'public.claim_coupon(uuid)',
    'public.preview_coupon(text)',
    'public.redeem_coupon(text)'
  ] loop
    execute format('revoke all on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated', f);
  end loop;
  foreach f in array array[
    'public.guard_profile_insert()',
    'public.create_signup_merchant_application()',
    'public.guard_merchant_write()',
    'public.guard_offer_write()',
    'public.guard_profile_write()',
    'public.guard_student_verification_write()',
    'public.sync_student_status_from_verification()',
    'public.guard_report_update()'
  ] loop
    execute format('revoke all on function %s from public, anon, authenticated', f);
  end loop;
end $$;

notify pgrst, 'reload schema';
