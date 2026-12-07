-- Learning & research benefits: subcategories, source metadata, student favorites,
-- submissions, and expiry reports. Public browsing stays open; campus licenses
-- are authenticated by the library, not by Campus Deal.

alter table public.campus_explore_items
  add column if not exists subcategory_id uuid,
  add column if not exists conditions_zh text not null default '',
  add column if not exists conditions_en text not null default '',
  add column if not exists summary_en text not null default '',
  add column if not exists eligibility_en text not null default '',
  add column if not exists how_to_use_en text not null default '',
  add column if not exists source_kind text not null default 'official_library',
  add column if not exists resource_status text not null default 'active';

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'campus_explore_items_source_kind_check'
  ) then
    alter table public.campus_explore_items
      add constraint campus_explore_items_source_kind_check
      check (source_kind in ('official_library', 'admin_curated', 'student_submission'));
  end if;
  if not exists (
    select 1 from pg_constraint where conname = 'campus_explore_items_resource_status_check'
  ) then
    alter table public.campus_explore_items
      add constraint campus_explore_items_resource_status_check
      check (resource_status in ('active', 'limited', 'expired', 'unverified'));
  end if;
end $$;

create table if not exists public.campus_explore_subcategories (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.campus_explore_categories(id) on delete cascade,
  slug text not null,
  name_zh text not null,
  name_en text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  unique (category_id, slug)
);

alter table public.campus_explore_items
  drop constraint if exists campus_explore_items_subcategory_id_fkey;

alter table public.campus_explore_items
  add constraint campus_explore_items_subcategory_id_fkey
  foreign key (subcategory_id) references public.campus_explore_subcategories(id) on delete set null;

create index if not exists campus_explore_items_subcategory_idx
  on public.campus_explore_items (subcategory_id);

update public.campus_explore_categories
set name_zh = '學習與研究福利', name_en = 'Learning & Research'
where slug = 'learning';

insert into public.campus_explore_subcategories (category_id, slug, name_zh, name_en, sort_order)
select c.id, v.slug, v.name_zh, v.name_en, v.sort_order
from public.campus_explore_categories c
join (
  values
    ('academic-databases', '學術資料庫', 'Academic Databases', 1),
    ('research-tools', '研究工具', 'Research Tools', 2),
    ('digital-reading', '電子書與雜誌', 'Digital Reading', 3),
    ('online-learning', '影音學習', 'Online Learning', 4),
    ('study-facilities', '空間與設備', 'Study Facilities', 5),
    ('library-access', '跨校借閱', 'Library Access', 6)
) as v(slug, name_zh, name_en, sort_order) on true
where c.slug = 'learning'
on conflict (category_id, slug) do update
set name_zh = excluded.name_zh, name_en = excluded.name_en, sort_order = excluded.sort_order;

create table if not exists public.campus_resource_favorites (
  user_id uuid not null references public.profiles(id) on delete cascade,
  item_id uuid not null references public.campus_explore_items(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, item_id)
);

create table if not exists public.campus_resource_submissions (
  id uuid primary key default gen_random_uuid(),
  university_id uuid not null references public.universities(id) on delete cascade,
  subcategory_id uuid references public.campus_explore_subcategories(id) on delete set null,
  submitter_id uuid not null references public.profiles(id) on delete cascade,
  name_zh text not null,
  name_en text not null default '',
  summary_zh text not null default '',
  eligibility_zh text not null default '',
  conditions_zh text not null default '',
  how_to_use_zh text not null default '',
  source_url text not null default '',
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  review_note text not null default '',
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists campus_resource_submissions_status_idx
  on public.campus_resource_submissions (status, created_at desc);

create table if not exists public.campus_resource_reports (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.campus_explore_items(id) on delete cascade,
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null,
  status text not null default 'open' check (status in ('open', 'confirmed', 'dismissed')),
  handled_by uuid references public.profiles(id) on delete set null,
  handled_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists campus_resource_reports_status_idx
  on public.campus_resource_reports (status, created_at desc);

alter table public.campus_explore_subcategories enable row level security;
alter table public.campus_resource_favorites enable row level security;
alter table public.campus_resource_submissions enable row level security;
alter table public.campus_resource_reports enable row level security;

drop policy if exists campus_subcategories_public_read on public.campus_explore_subcategories;
create policy campus_subcategories_public_read
  on public.campus_explore_subcategories
  for select to anon, authenticated
  using (true);

drop policy if exists campus_resource_fav_read on public.campus_resource_favorites;
create policy campus_resource_fav_read
  on public.campus_resource_favorites
  for select to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());

drop policy if exists campus_resource_fav_insert on public.campus_resource_favorites;
create policy campus_resource_fav_insert
  on public.campus_resource_favorites
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'student'
    )
  );

drop policy if exists campus_resource_fav_delete on public.campus_resource_favorites;
create policy campus_resource_fav_delete
  on public.campus_resource_favorites
  for delete to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());

drop policy if exists campus_resource_submissions_insert on public.campus_resource_submissions;
create policy campus_resource_submissions_insert
  on public.campus_resource_submissions
  for insert to authenticated
  with check (
    submitter_id = (select auth.uid())
    and status = 'pending'
    and exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'student'
    )
  );

drop policy if exists campus_resource_submissions_read on public.campus_resource_submissions;
create policy campus_resource_submissions_read
  on public.campus_resource_submissions
  for select to authenticated
  using (submitter_id = (select auth.uid()) or public.is_admin());

drop policy if exists campus_resource_submissions_admin on public.campus_resource_submissions;
create policy campus_resource_submissions_admin
  on public.campus_resource_submissions
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists campus_resource_reports_insert on public.campus_resource_reports;
create policy campus_resource_reports_insert
  on public.campus_resource_reports
  for insert to authenticated
  with check (
    reporter_id = (select auth.uid())
    and status = 'open'
    and exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'student'
    )
  );

drop policy if exists campus_resource_reports_read on public.campus_resource_reports;
create policy campus_resource_reports_read
  on public.campus_resource_reports
  for select to authenticated
  using (reporter_id = (select auth.uid()) or public.is_admin());

drop policy if exists campus_resource_reports_admin on public.campus_resource_reports;
create policy campus_resource_reports_admin
  on public.campus_resource_reports
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

grant select on public.campus_explore_subcategories to anon, authenticated;
grant select, insert, delete on public.campus_resource_favorites to authenticated;
grant select, insert, update on public.campus_resource_submissions to authenticated;
grant select, insert, update on public.campus_resource_reports to authenticated;
