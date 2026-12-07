-- Student membership: extend submissions, reviews, notifications, and proof storage.
-- Public rows stay in offers / campus_explore_items. Unpublished submissions stay private.

alter table public.campus_resource_submissions
  alter column university_id drop not null;

alter table public.campus_resource_submissions
  add column if not exists info_scope text not null default 'campus',
  add column if not exists offer_category_id uuid references public.categories (id) on delete set null,
  add column if not exists campus_category_id uuid references public.campus_explore_categories (id) on delete set null,
  add column if not exists provider_name text not null default '',
  add column if not exists starts_on date,
  add column if not exists ends_on date,
  add column if not exists open_ended boolean not null default false,
  add column if not exists proof_path text not null default '',
  add column if not exists extra_note text not null default '',
  add column if not exists published_item_id uuid references public.campus_explore_items (id) on delete set null,
  add column if not exists published_offer_id uuid references public.offers (id) on delete set null,
  add column if not exists revises_item_id uuid references public.campus_explore_items (id) on delete set null,
  add column if not exists revises_offer_id uuid references public.offers (id) on delete set null,
  add column if not exists updated_at timestamptz not null default now();

alter table public.campus_resource_submissions
  drop constraint if exists campus_resource_submissions_status_check;

alter table public.campus_resource_submissions
  add constraint campus_resource_submissions_status_check
  check (status in ('draft', 'pending', 'approved', 'revision_required', 'rejected', 'withdrawn'));

alter table public.campus_resource_submissions
  drop constraint if exists campus_resource_submissions_scope_check;

alter table public.campus_resource_submissions
  add constraint campus_resource_submissions_scope_check
  check (info_scope in ('nationwide', 'campus'));

create unique index if not exists campus_resource_submissions_published_item_uidx
  on public.campus_resource_submissions (published_item_id)
  where published_item_id is not null;

create unique index if not exists campus_resource_submissions_published_offer_uidx
  on public.campus_resource_submissions (published_offer_id)
  where published_offer_id is not null;

create index if not exists campus_resource_submissions_submitter_idx
  on public.campus_resource_submissions (submitter_id, created_at desc);

create index if not exists campus_resource_submissions_status_idx
  on public.campus_resource_submissions (status, created_at desc);

alter table public.offers
  add column if not exists provider_name text not null default '',
  add column if not exists contribution_origin text not null default '';

alter table public.offers
  drop constraint if exists offers_contribution_origin_check;

alter table public.offers
  add constraint offers_contribution_origin_check
  check (contribution_origin in ('', 'student'));

alter table public.campus_resource_reports
  add column if not exists detail text not null default '',
  add column if not exists proof_path text not null default '',
  add column if not exists resolution_note text not null default '',
  add column if not exists reason_code text not null default 'other';

alter table public.reports
  add column if not exists detail text not null default '',
  add column if not exists proof_path text not null default '',
  add column if not exists resolution_note text not null default '',
  add column if not exists reason_code text not null default 'other';

create table if not exists public.submission_reviews (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null references public.campus_resource_submissions (id) on delete cascade,
  reviewer_id uuid references public.profiles (id) on delete set null,
  decision text not null check (decision in ('approved', 'revision_required', 'rejected')),
  note text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists submission_reviews_submission_idx
  on public.submission_reviews (submission_id, created_at desc);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null,
  title_zh text not null,
  title_en text not null default '',
  body_zh text not null default '',
  body_en text not null default '',
  href text not null default '',
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists notifications_user_unread_idx
  on public.notifications (user_id, created_at desc);

alter table public.submission_reviews enable row level security;
alter table public.notifications enable row level security;

grant select on public.submission_reviews to authenticated;
grant select, update on public.notifications to authenticated;

drop policy if exists campus_resource_submissions_insert on public.campus_resource_submissions;
create policy campus_resource_submissions_insert
  on public.campus_resource_submissions
  for insert
  to authenticated
  with check (
    submitter_id = (select auth.uid())
    and status in ('draft', 'pending')
    and exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'student'
    )
  );

drop policy if exists campus_resource_submissions_student_update on public.campus_resource_submissions;
create policy campus_resource_submissions_student_update
  on public.campus_resource_submissions
  for update
  to authenticated
  using (
    submitter_id = (select auth.uid())
    and status in ('draft', 'pending', 'revision_required', 'rejected')
  )
  with check (
    submitter_id = (select auth.uid())
    and status in ('draft', 'pending', 'withdrawn')
  );

drop policy if exists campus_resource_reports_insert on public.campus_resource_reports;
create policy campus_resource_reports_insert
  on public.campus_resource_reports
  for insert
  to authenticated
  with check (
    reporter_id = (select auth.uid())
    and status in ('open', 'pending')
    and exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'student'
    )
  );

drop policy if exists submission_reviews_read on public.submission_reviews;
create policy submission_reviews_read
  on public.submission_reviews
  for select
  to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.campus_resource_submissions s
      where s.id = submission_id and s.submitter_id = (select auth.uid())
    )
  );

drop policy if exists notifications_read on public.notifications;
create policy notifications_read
  on public.notifications
  for select
  to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());

drop policy if exists notifications_mark_read on public.notifications;
create policy notifications_mark_read
  on public.notifications
  for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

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
     or new.reviewed_at is distinct from old.reviewed_at then
    raise exception 'cannot change review fields';
  end if;
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists campus_resource_submissions_guard on public.campus_resource_submissions;
create trigger campus_resource_submissions_guard
  before insert or update on public.campus_resource_submissions
  for each row execute function public.guard_submission_write();

create or replace function public.guard_notification_update()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if public.is_admin() then
    return new;
  end if;
  if new.user_id is distinct from old.user_id
     or new.kind is distinct from old.kind
     or new.title_zh is distinct from old.title_zh
     or new.title_en is distinct from old.title_en
     or new.body_zh is distinct from old.body_zh
     or new.body_en is distinct from old.body_en
     or new.href is distinct from old.href
     or new.created_at is distinct from old.created_at then
    raise exception 'only the read state can change';
  end if;
  return new;
end;
$$;

drop trigger if exists notifications_guard on public.notifications;
create trigger notifications_guard
  before update on public.notifications
  for each row execute function public.guard_notification_update();

create or replace function public.notify_member_event()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  target uuid;
  href text;
begin
  if tg_table_name = 'campus_resource_submissions' then
    target := new.submitter_id;
    href := '/student/submissions/' || new.id::text;
    if tg_op = 'INSERT' and new.status = 'pending' then
      insert into public.notifications (user_id, kind, title_zh, title_en, body_zh, body_en, href)
      values (target, 'submission_received', '投稿已送出', 'Submission received', '管理員審核通過後才會公開。', 'It stays private until an admin approves it.', href);
    elsif tg_op = 'UPDATE' and new.status is distinct from old.status then
      if new.status = 'pending' and old.status in ('draft', 'revision_required', 'rejected') then
        insert into public.notifications (user_id, kind, title_zh, title_en, body_zh, body_en, href)
        values (target, 'submission_received', '投稿已送出', 'Submission received', '已重新送審，通過後才會公開。', 'Sent for review again. It stays private until approved.', href);
      elsif new.status = 'approved' then
        insert into public.notifications (user_id, kind, title_zh, title_en, body_zh, body_en, href)
        values (target, 'submission_approved', '投稿已通過', 'Submission approved', '這則資訊已公開。', 'This information is now public.', href);
      elsif new.status = 'revision_required' then
        insert into public.notifications (user_id, kind, title_zh, title_en, body_zh, body_en, href)
        values (target, 'submission_revision', '投稿需要補充', 'Revision requested', coalesce(new.review_note, ''), coalesce(new.review_note, ''), href);
      elsif new.status = 'rejected' then
        insert into public.notifications (user_id, kind, title_zh, title_en, body_zh, body_en, href)
        values (target, 'submission_rejected', '投稿未通過', 'Submission rejected', coalesce(new.review_note, ''), coalesce(new.review_note, ''), href);
      end if;
    end if;
  elsif tg_table_name = 'campus_resource_reports' then
    target := new.reporter_id;
    href := '/student/reports';
    if tg_op = 'UPDATE' and new.status is distinct from old.status and new.status in ('resolved', 'confirmed', 'dismissed') then
      insert into public.notifications (user_id, kind, title_zh, title_en, body_zh, body_en, href)
      values (
        target,
        'report_handled',
        '資訊回報已處理',
        'Your report was handled',
        coalesce(new.resolution_note, ''),
        coalesce(new.resolution_note, ''),
        href
      );
    end if;
  elsif tg_table_name = 'reports' then
    target := new.reporter_id;
    href := '/student/reports';
    if target is not null and tg_op = 'UPDATE' and new.status is distinct from old.status and new.status in ('resolved', 'dismissed') then
      insert into public.notifications (user_id, kind, title_zh, title_en, body_zh, body_en, href)
      values (target, 'report_handled', '資訊回報已處理', 'Your report was handled', coalesce(new.resolution_note, ''), coalesce(new.resolution_note, ''), href);
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists campus_resource_submissions_notify on public.campus_resource_submissions;
create trigger campus_resource_submissions_notify
  after insert or update of status on public.campus_resource_submissions
  for each row execute function public.notify_member_event();

drop trigger if exists campus_resource_reports_notify on public.campus_resource_reports;
create trigger campus_resource_reports_notify
  after update of status on public.campus_resource_reports
  for each row execute function public.notify_member_event();

drop trigger if exists reports_notify on public.reports;
create trigger reports_notify
  after update of status on public.reports
  for each row execute function public.notify_member_event();

revoke all on function public.guard_submission_write() from public;
revoke all on function public.guard_notification_update() from public;
revoke all on function public.notify_member_event() from public;

create or replace function public.admin_review_submission(
  p_id uuid,
  p_decision text,
  p_note text default '',
  p_merge_item_id uuid default null,
  p_merge_offer_id uuid default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v public.campus_resource_submissions%rowtype;
  v_item uuid;
  v_offer uuid;
  v_slug text;
  v_category uuid;
  v_label text;
begin
  if not public.is_admin() then
    raise exception 'admin only';
  end if;
  if p_decision not in ('approved', 'revision_required', 'rejected') then
    raise exception 'invalid decision';
  end if;

  select * into v
  from public.campus_resource_submissions
  where id = p_id
  for update;

  if not found then
    raise exception 'submission not found';
  end if;

  if v.status = 'approved' and p_decision = 'approved' then
    return coalesce(v.published_item_id, v.published_offer_id);
  end if;

  if v.status not in ('pending', 'revision_required') and not (v.status = 'approved' and p_decision <> 'approved') then
    if v.status = 'approved' then
      raise exception 'already published';
    end if;
    raise exception 'submission is not awaiting review';
  end if;

  if p_decision in ('revision_required', 'rejected') and length(trim(coalesce(p_note, ''))) = 0 then
    raise exception 'a note is required';
  end if;

  insert into public.submission_reviews (submission_id, reviewer_id, decision, note)
  values (v.id, auth.uid(), p_decision, trim(coalesce(p_note, '')));

  if p_decision <> 'approved' then
    update public.campus_resource_submissions
    set status = p_decision,
        review_note = trim(p_note),
        reviewed_by = auth.uid(),
        reviewed_at = now(),
        updated_at = now()
    where id = v.id;
    return v.id;
  end if;

  v_label := left(coalesce(nullif(v.summary_zh, ''), v.name_zh), 48);

  if v.info_scope = 'nationwide' or p_merge_offer_id is not null or v.revises_offer_id is not null or v.published_offer_id is not null then
    v_offer := coalesce(p_merge_offer_id, v.revises_offer_id, v.published_offer_id);
    if v_offer is not null then
      update public.offers
      set title = v.name_zh,
          subtitle = v.provider_name,
          description = v.summary_zh,
          discount_label = v_label,
          terms = case when v.conditions_zh = '' then '{}'::text[] else array[v.conditions_zh] end,
          category_id = coalesce(v.offer_category_id, category_id),
          provider_name = v.provider_name,
          contribution_origin = 'student',
          source_url = v.source_url,
          eligibility = v.eligibility_zh,
          how_to_use = v.how_to_use_zh,
          starts_at = coalesce(v.starts_on::timestamptz, starts_at),
          ends_at = case when v.open_ended then null else coalesce(v.ends_on::timestamptz, ends_at) end,
          status = 'published',
          last_verified_at = now(),
          updated_at = now()
      where id = v_offer;
    else
      if v.offer_category_id is null then
        raise exception 'nationwide submissions need a category';
      end if;
      v_slug := 'student-' || left(v.id::text, 8);
      insert into public.offers (
        category_id, slug, title, subtitle, description, discount_label, terms,
        starts_at, ends_at, stock_total, stock_remaining, status,
        source_type, source_url, redemption_type, eligibility, how_to_use,
        provider_name, contribution_origin, created_by, last_verified_at
      ) values (
        v.offer_category_id,
        v_slug,
        v.name_zh,
        v.provider_name,
        v.summary_zh,
        v_label,
        case when v.conditions_zh = '' then '{}'::text[] else array[v.conditions_zh] end,
        coalesce(v.starts_on::timestamptz, now()),
        case when v.open_ended then null else v.ends_on::timestamptz end,
        0,
        0,
        'published',
        'admin_curated',
        v.source_url,
        case when v.source_url = '' then 'howto'::public.redemption_type else 'external_link'::public.redemption_type end,
        v.eligibility_zh,
        v.how_to_use_zh,
        v.provider_name,
        'student',
        v.submitter_id,
        now()
      )
      returning id into v_offer;
    end if;

    update public.campus_resource_submissions
    set published_offer_id = null,
        updated_at = now()
    where published_offer_id = v_offer
      and id <> v.id;

    update public.campus_resource_submissions
    set status = 'approved',
        review_note = trim(coalesce(p_note, '')),
        reviewed_by = auth.uid(),
        reviewed_at = now(),
        published_offer_id = v_offer,
        updated_at = now()
    where id = v.id;
    return v_offer;
  end if;

  if v.university_id is null then
    raise exception 'campus submissions need a school';
  end if;
  v_category := v.campus_category_id;
  if v_category is null then
    select id into v_category from public.campus_explore_categories where slug = 'learning' limit 1;
  end if;
  if v_category is null then
    raise exception 'campus submissions need a category';
  end if;

  v_item := coalesce(p_merge_item_id, v.revises_item_id, v.published_item_id);
  if v_item is not null then
    update public.campus_explore_items
    set name_zh = v.name_zh,
        name_en = coalesce(nullif(v.name_en, ''), name_en),
        summary_zh = v.summary_zh,
        description_zh = v.summary_zh,
        eligibility_zh = v.eligibility_zh,
        conditions_zh = v.conditions_zh,
        how_to_use_zh = v.how_to_use_zh,
        source_url = v.source_url,
        brand_name_zh = v.provider_name,
        category_id = v_category,
        university_id = v.university_id,
        discount_label = v_label,
        source_kind = 'student_submission',
        resource_status = 'active',
        status = 'published',
        verified_at = current_date,
        updated_at = now()
    where id = v_item;
  else
    v_slug := 'student-' || left(v.id::text, 8);
    insert into public.campus_explore_items (
      university_id, category_id, subcategory_id, slug, name_zh, name_en,
      summary_zh, description_zh, eligibility_zh, conditions_zh, how_to_use_zh,
      source_url, verified_at, discount_label, price_range, brand_name_zh,
      deal_kind, source_kind, resource_status, status, search_text
    ) values (
      v.university_id, v_category, v.subcategory_id, v_slug, v.name_zh, coalesce(v.name_en, ''),
      v.summary_zh, v.summary_zh, v.eligibility_zh, v.conditions_zh, v.how_to_use_zh,
      v.source_url, current_date, v_label, '', v.provider_name,
      'public_info', 'student_submission', 'active', 'published',
      v.name_zh || ' ' || v.provider_name || ' ' || v.summary_zh
    )
    returning id into v_item;
  end if;

  update public.campus_resource_submissions
  set published_item_id = null,
      updated_at = now()
  where published_item_id = v_item
    and id <> v.id;

  update public.campus_resource_submissions
  set status = 'approved',
      review_note = trim(coalesce(p_note, '')),
      reviewed_by = auth.uid(),
      reviewed_at = now(),
      published_item_id = v_item,
      updated_at = now()
  where id = v.id;
  return v_item;
end;
$$;

revoke all on function public.admin_review_submission(uuid, text, text, uuid, uuid) from public;
grant execute on function public.admin_review_submission(uuid, text, text, uuid, uuid) to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('avatars', 'avatars', true, 2097152, array['image/jpeg', 'image/png', 'image/webp']::text[]),
  ('submission-proofs', 'submission-proofs', false, 5242880, array['image/jpeg', 'image/png', 'image/webp']::text[])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists avatars_public_read on storage.objects;
create policy avatars_public_read
  on storage.objects for select
  to public
  using (bucket_id = 'avatars');

drop policy if exists avatars_own_insert on storage.objects;
create policy avatars_own_insert
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists avatars_own_update on storage.objects;
create policy avatars_own_update
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists avatars_own_delete on storage.objects;
create policy avatars_own_delete
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists proofs_select on storage.objects;
create policy proofs_select
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'submission-proofs'
    and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or public.is_admin()
    )
  );

drop policy if exists proofs_insert on storage.objects;
create policy proofs_insert
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'submission-proofs'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists proofs_update on storage.objects;
create policy proofs_update
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'submission-proofs'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'submission-proofs'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists proofs_delete on storage.objects;
create policy proofs_delete
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'submission-proofs'
    and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or public.is_admin()
    )
  );
