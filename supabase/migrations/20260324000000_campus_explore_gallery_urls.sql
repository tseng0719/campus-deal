alter table public.campus_explore_items
  add column if not exists gallery_urls text[] not null default '{}';

alter table public.campus_explore_items
  add column if not exists official_links jsonb not null default '[]'::jsonb;
