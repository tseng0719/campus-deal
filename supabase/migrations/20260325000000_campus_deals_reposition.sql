-- Reposition campus explore as curated student deals (keep legacy rows/data).
alter table public.campus_explore_items add column if not exists brand_name_zh text not null default '';
alter table public.campus_explore_items add column if not exists discount_label text not null default '';
alter table public.campus_explore_items add column if not exists eligibility_zh text not null default '';
alter table public.campus_explore_items add column if not exists how_to_use_zh text not null default '';
alter table public.campus_explore_items add column if not exists period_note_zh text not null default '';
alter table public.campus_explore_items add column if not exists deal_kind text not null default 'public_info';
alter table public.campus_explore_items add column if not exists search_text text not null default '';

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'campus_explore_items_deal_kind_check'
  ) then
    alter table public.campus_explore_items
      add constraint campus_explore_items_deal_kind_check
      check (deal_kind in ('public_info', 'partner'));
  end if;
end $$;
