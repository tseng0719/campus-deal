-- An admin with a school only manages that school's campus articles.

create or replace function public.admin_school_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select p.university_id
  from public.profiles p
  where p.id = (select auth.uid())
    and p.role = 'admin'
$$;

revoke all on function public.admin_school_id() from public;
grant execute on function public.admin_school_id() to authenticated;

create or replace function public.guard_admin_school()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if auth.uid() is not null
     and old.role = 'admin'
     and old.university_id is not null
     and new.university_id is distinct from old.university_id then
    raise exception 'school admins stay with their school';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_admin_school_guard on public.profiles;
create trigger profiles_admin_school_guard
  before update of university_id on public.profiles
  for each row execute function public.guard_admin_school();

revoke all on function public.guard_admin_school() from public;

drop policy if exists campus_explore_items_admin_write on public.campus_explore_items;
create policy campus_explore_items_admin_write
  on public.campus_explore_items
  for all
  to authenticated
  using (
    public.is_admin()
    and (
      public.admin_school_id() is null
      or university_id = public.admin_school_id()
    )
  )
  with check (
    public.is_admin()
    and (
      public.admin_school_id() is null
      or university_id = public.admin_school_id()
    )
  );

drop policy if exists campus_resource_reports_admin on public.campus_resource_reports;
create policy campus_resource_reports_admin
  on public.campus_resource_reports
  for update
  to authenticated
  using (
    public.is_admin()
    and (
      public.admin_school_id() is null
      or exists (
        select 1
        from public.campus_explore_items item
        where item.id = campus_resource_reports.item_id
          and item.university_id = public.admin_school_id()
      )
    )
  )
  with check (
    public.is_admin()
    and (
      public.admin_school_id() is null
      or exists (
        select 1
        from public.campus_explore_items item
        where item.id = campus_resource_reports.item_id
          and item.university_id = public.admin_school_id()
      )
    )
  );

update public.profiles
set university_id = (select id from public.universities where slug = 'fju' limit 1)
where role = 'admin'
  and university_id is null
  and exists (select 1 from public.universities where slug = 'fju');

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

  if public.admin_school_id() is not null
     and (v.info_scope = 'nationwide' or v.university_id is distinct from public.admin_school_id()) then
    raise exception 'school admins can only review their own school';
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
