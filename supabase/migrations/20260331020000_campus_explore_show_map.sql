-- Admins decide whether a deal shows a map on the student page.
-- Deals without a real place (online services, campus-wide info) simply keep show_map = false.
alter table public.campus_explore_items
  add column if not exists show_map boolean not null default false;

-- Backfill: deals with admin-located coordinates, or a place-specific address.
update public.campus_explore_items i
set show_map = true
from public.universities u
where u.id = i.university_id
  and (
    (i.lat is not null and i.lng is not null)
    or (
      u.slug <> 'fju'
      and i.slug like u.slug || '-%'
      and regexp_replace(i.slug, '^[a-z]+-', '') in
        ('library', 'sports', 'health', 'counseling', 'sao', 'dorm')
      and i.address <> ''
      and i.address not like '線上%'
    )
    or (
      u.slug = 'fju'
      and i.slug in (
        'fju-clinic',
        'fju-fitness-center',
        'fju-swimming-pool',
        'fju-lib-discussion',
        'fju-lib-studio',
        'fju-lib-media-room'
      )
    )
  );
