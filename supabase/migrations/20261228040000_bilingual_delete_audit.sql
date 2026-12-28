-- English fields for offers and announcements, admin delete, and audit before/after.

alter table public.offers
  add column if not exists title_en text not null default '',
  add column if not exists subtitle_en text not null default '',
  add column if not exists description_en text not null default '',
  add column if not exists discount_label_en text not null default '',
  add column if not exists eligibility_en text not null default '',
  add column if not exists how_to_use_en text not null default '';

alter table public.announcements
  add column if not exists title_en text not null default '',
  add column if not exists body_en text not null default '';

grant delete on public.offers, public.announcements, public.campus_explore_items to authenticated;

drop policy if exists offers_super_delete on public.offers;
create policy offers_super_delete on public.offers for delete to authenticated
  using ((select campus_private.is_super_admin()) and source_type = 'admin_curated');

drop policy if exists announcements_super_delete on public.announcements;
create policy announcements_super_delete on public.announcements for delete to authenticated
  using ((select campus_private.is_super_admin()));

drop policy if exists campus_items_admin_delete on public.campus_explore_items;
create policy campus_items_admin_delete on public.campus_explore_items for delete to authenticated
  using (campus_private.can_manage_school(university_id));

notify pgrst, 'reload schema';
