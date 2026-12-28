-- Uploaded photos for offers, merchants, brands, announcements, categories,
-- student submissions and campus benefits.

create table if not exists public.content_photos (
  kind text not null check (kind in ('offer', 'merchant', 'brand', 'announcement', 'category', 'submission')),
  entity_id text not null check (entity_id ~ '^[A-Za-z0-9_-]{1,80}$'),
  path text not null,
  updated_by uuid references auth.users (id) on delete set null default auth.uid(),
  updated_at timestamptz not null default now(),
  primary key (kind, entity_id),
  check (starts_with(path, kind || '/' || entity_id || '/') and path !~ '\.\.')
);

create index if not exists content_photos_updated_by_idx on public.content_photos (updated_by);

alter table public.content_photos enable row level security;

create or replace function campus_private.photo_uuid(p_value text)
returns uuid
language sql
immutable
set search_path = ''
as $$
  select case
    when p_value ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then p_value::uuid
  end;
$$;

create or replace function campus_private.can_edit_content_photo(p_kind text, p_id text)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_user uuid := (select auth.uid());
  v_id uuid := campus_private.photo_uuid(p_id);
begin
  if v_user is null or p_id is null then
    return false;
  end if;
  if campus_private.is_super_admin() then
    return case p_kind
      when 'offer' then exists (select 1 from public.offers o where o.id = v_id)
      when 'merchant' then exists (select 1 from public.merchants m where m.id = v_id)
      when 'brand' then exists (select 1 from public.brands b where b.id = v_id)
      when 'announcement' then exists (select 1 from public.announcements a where a.id = v_id)
      when 'category' then exists (select 1 from public.categories c where c.slug = p_id)
      when 'submission' then exists (select 1 from public.campus_resource_submissions s where s.id = v_id)
      when 'campus' then exists (select 1 from public.campus_explore_items i where i.id = v_id)
      else false
    end;
  end if;
  return case p_kind
    when 'offer' then exists (
      select 1 from public.offers o
      join public.merchants m on m.id = o.merchant_id
      where o.id = v_id and m.owner_id = v_user and m.status = 'approved'
        and o.status in ('draft', 'pending_review', 'rejected')
    )
    when 'merchant' then exists (select 1 from public.merchants m where m.id = v_id and m.owner_id = v_user)
    when 'submission' then exists (
      select 1 from public.campus_resource_submissions s
      where s.id = v_id and s.submitter_id = v_user
        and s.status in ('draft', 'pending', 'revision_required', 'rejected')
    )
    when 'campus' then exists (
      select 1 from public.campus_explore_items i
      where i.id = v_id and campus_private.can_manage_school(i.university_id)
    )
    else false
  end;
end;
$$;

create or replace function campus_private.can_read_content_photo(p_kind text, p_id text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when p_kind = 'submission' then
      campus_private.is_super_admin()
      or exists (
        select 1 from public.campus_resource_submissions s
        where s.id = campus_private.photo_uuid(p_id) and s.submitter_id = (select auth.uid())
      )
    else true
  end;
$$;

create or replace function campus_private.touch_content_photo()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  new.updated_by := (select auth.uid());
  return new;
end;
$$;

drop trigger if exists content_photos_touch on public.content_photos;
create trigger content_photos_touch
  before insert or update on public.content_photos
  for each row execute function campus_private.touch_content_photo();

revoke all on function campus_private.photo_uuid(text), campus_private.can_edit_content_photo(text, text),
  campus_private.can_read_content_photo(text, text), campus_private.touch_content_photo() from public;
grant execute on function campus_private.photo_uuid(text), campus_private.can_edit_content_photo(text, text),
  campus_private.can_read_content_photo(text, text) to authenticated;

revoke all on public.content_photos from anon, authenticated;
grant select on public.content_photos to anon, authenticated;
grant insert, update, delete on public.content_photos to authenticated;
grant all on public.content_photos to service_role;

drop policy if exists content_photos_public_select on public.content_photos;
create policy content_photos_public_select on public.content_photos for select to anon, authenticated
  using (kind <> 'submission');
drop policy if exists content_photos_submission_select on public.content_photos;
create policy content_photos_submission_select on public.content_photos for select to authenticated
  using (kind = 'submission' and campus_private.can_read_content_photo(kind, entity_id));
drop policy if exists content_photos_insert on public.content_photos;
create policy content_photos_insert on public.content_photos for insert to authenticated
  with check (campus_private.can_edit_content_photo(kind, entity_id));
drop policy if exists content_photos_update on public.content_photos;
create policy content_photos_update on public.content_photos for update to authenticated
  using (campus_private.can_edit_content_photo(kind, entity_id))
  with check (campus_private.can_edit_content_photo(kind, entity_id));
drop policy if exists content_photos_delete on public.content_photos;
create policy content_photos_delete on public.content_photos for delete to authenticated
  using (campus_private.can_edit_content_photo(kind, entity_id));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('content-photos', 'content-photos', true, 2097152, array['image/jpeg', 'image/png', 'image/webp']::text[])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists content_photos_object_select on storage.objects;
create policy content_photos_object_select on storage.objects for select to authenticated
  using (
    bucket_id = 'content-photos'
    and (
      campus_private.can_edit_content_photo((storage.foldername(name))[1], (storage.foldername(name))[2])
      or (storage.foldername(name))[1] <> 'submission'
    )
  );
drop policy if exists content_photos_object_insert on storage.objects;
create policy content_photos_object_insert on storage.objects for insert to authenticated
  with check (
    bucket_id = 'content-photos'
    and array_length(storage.foldername(name), 1) = 2
    and campus_private.can_edit_content_photo((storage.foldername(name))[1], (storage.foldername(name))[2])
  );
drop policy if exists content_photos_object_delete on storage.objects;
create policy content_photos_object_delete on storage.objects for delete to authenticated
  using (
    bucket_id = 'content-photos'
    and campus_private.can_edit_content_photo((storage.foldername(name))[1], (storage.foldername(name))[2])
  );

notify pgrst, 'reload schema';
