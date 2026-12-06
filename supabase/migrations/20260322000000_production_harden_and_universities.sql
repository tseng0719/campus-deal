-- Soft-remove fictional partner merchants from public surface
update public.offers
set status = 'archived', updated_at = now()
where source_type = 'merchant' and status = 'published';

update public.merchants
set status = 'suspended', featured = false, updated_at = now()
where status = 'approved';

alter table public.universities
  add column if not exists slug text,
  add column if not exists region text not null default '',
  add column if not exists school_type text not null default 'university',
  add column if not exists email_domain text not null default '',
  add column if not exists area_label_zh text not null default '',
  add column if not exists area_label_en text not null default '';

create unique index if not exists universities_slug_uidx on public.universities (slug);
create index if not exists universities_region_idx on public.universities (region);
create index if not exists universities_name_zh_idx on public.universities (name_zh);
