alter table public.universities
  add column if not exists explore_open boolean not null default false;

update public.universities set explore_open = (slug = 'fju');

create table if not exists public.campus_explore_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_zh text not null,
  name_en text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.campus_explore_areas (
  id uuid primary key default gen_random_uuid(),
  university_id uuid not null references public.universities(id) on delete cascade,
  slug text not null,
  name_zh text not null,
  name_en text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  unique (university_id, slug)
);

create table if not exists public.campus_explore_items (
  id uuid primary key default gen_random_uuid(),
  university_id uuid not null references public.universities(id) on delete cascade,
  category_id uuid not null references public.campus_explore_categories(id),
  area_id uuid references public.campus_explore_areas(id) on delete set null,
  slug text not null,
  name_zh text not null,
  name_en text not null default '',
  summary_zh text not null default '',
  description_zh text not null default '',
  address text not null default '',
  lat double precision,
  lng double precision,
  source_url text not null default '',
  verified_at date,
  open_hours text not null default '',
  price_range text not null default '',
  cover_image_url text not null default '',
  image_credit text not null default '',
  status text not null default 'draft' check (status in ('draft','published','archived')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (university_id, slug)
);

create index if not exists campus_explore_items_uni_status_idx
  on public.campus_explore_items (university_id, status);
