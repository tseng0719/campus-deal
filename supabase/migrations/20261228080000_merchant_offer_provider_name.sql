-- Keep merchant offer cards in sync with the current shop name after edits.

create or replace function public.save_merchant_offer(
  p_offer_id uuid,
  p_payload jsonb,
  p_university_ids uuid[],
  p_submit boolean default true
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_merchant public.merchants%rowtype;
  v_offer public.offers%rowtype;
  v_id uuid := p_offer_id;
  v_type text := coalesce(p_payload ->> 'deal_type', 'merchant_deal');
  v_title text := left(trim(coalesce(p_payload ->> 'title', '')), 120);
  v_discount text := left(trim(coalesce(p_payload ->> 'discount_label', '')), 60);
  v_desc text := left(trim(coalesce(p_payload ->> 'description', '')), 2000);
  v_unit text := left(trim(coalesce(p_payload ->> 'partnership_unit', '')), 120);
  v_category uuid := nullif(p_payload ->> 'category_id', '')::uuid;
  v_starts timestamptz := nullif(p_payload ->> 'starts_at', '')::timestamptz;
  v_ends timestamptz := nullif(p_payload ->> 'ends_at', '')::timestamptz;
  v_stock int := coalesce(nullif(p_payload ->> 'stock_total', '')::int, 0);
  v_terms text[];
  v_schools uuid[];
  v_status public.offer_status;
  v_claimed int := 0;
  v_eligibility text;
begin
  if campus_private.my_role() is distinct from 'merchant' then
    raise exception 'merchant only';
  end if;
  if v_type not in ('merchant_deal', 'campus_partnership') then
    raise exception 'invalid deal type';
  end if;

  if v_id is not null then
    select * into v_offer from public.offers where id = v_id for update;
    if not found or v_offer.source_type <> 'merchant' then
      raise exception 'offer not found';
    end if;
    select * into v_merchant from public.merchants where id = v_offer.merchant_id;
    if v_merchant.owner_id is distinct from auth.uid() then
      raise exception 'NOT_MERCHANT_OWNER';
    end if;
    v_claimed := v_offer.claim_count;
  else
    select * into v_merchant from public.merchants
    where owner_id = auth.uid() and status = 'approved'
    order by created_at desc limit 1;
  end if;
  if v_merchant.id is null or v_merchant.status <> 'approved' then
    raise exception 'MERCHANT_NOT_APPROVED';
  end if;

  if v_title = '' or v_discount = '' or v_desc = '' or v_category is null then
    raise exception 'missing offer fields';
  end if;
  if v_starts is null or v_ends is null or v_ends <= v_starts then
    raise exception 'invalid offer period';
  end if;
  if v_stock <= 0 or v_stock < v_claimed then
    raise exception 'invalid stock';
  end if;

  select coalesce(array_agg(distinct s.id), '{}') into v_schools
  from public.universities s
  where s.id = any (coalesce(p_university_ids, '{}')) and s.is_active;
  if coalesce(array_length(p_university_ids, 1), 0) > 0 and coalesce(array_length(v_schools, 1), 0) = 0 then
    raise exception 'invalid school';
  end if;
  if v_type = 'campus_partnership' then
    if coalesce(array_length(v_schools, 1), 0) = 0 then
      raise exception 'campus partnership needs a school';
    end if;
    if v_unit = '' then
      raise exception 'campus partnership needs a partner unit';
    end if;
  else
    v_unit := '';
  end if;

  select coalesce(array_agg(left(trim(t), 200)), '{}') into v_terms
  from jsonb_array_elements_text(coalesce(p_payload -> 'terms', '[]'::jsonb)) t
  where trim(t) <> '';

  v_status := case when p_submit then 'pending_review'::public.offer_status else 'draft'::public.offer_status end;
  v_eligibility := case
    when coalesce(array_length(v_schools, 1), 0) = 0 then '已完成學生驗證的大學生'
    else '指定學校且已完成學生驗證的學生'
  end;

  perform campus_private.begin_workflow();
  if v_id is null then
    insert into public.offers (
      merchant_id, category_id, slug, title, subtitle, description, discount_label, terms,
      starts_at, ends_at, stock_total, stock_remaining, claim_count, status,
      source_type, redemption_type, eligibility, how_to_use, created_by, provider_name,
      deal_type, partnership_unit, submitted_at
    ) values (
      v_merchant.id, v_category, 'deal-' || left(replace(gen_random_uuid()::text, '-', ''), 12),
      v_title, v_merchant.name, v_desc, v_discount, v_terms,
      v_starts, v_ends, v_stock, v_stock, 0, v_status,
      'merchant', 'platform_coupon', v_eligibility, '領券後向店員出示核銷碼', auth.uid(), v_merchant.name,
      v_type, v_unit, case when p_submit then now() end
    )
    returning id into v_id;
  else
    update public.offers
    set category_id = v_category, title = v_title, description = v_desc, discount_label = v_discount,
        terms = v_terms, starts_at = v_starts, ends_at = v_ends, stock_total = v_stock,
        stock_remaining = v_stock - v_claimed, status = v_status, eligibility = v_eligibility,
        deal_type = v_type, partnership_unit = v_unit,
        subtitle = v_merchant.name, provider_name = v_merchant.name,
        submitted_at = case when p_submit then now() else null end, updated_at = now()
    where id = v_id;
    delete from public.offer_universities where offer_id = v_id;
  end if;

  insert into public.offer_universities (offer_id, university_id, review_status)
  select v_id, s, case when v_type = 'campus_partnership' then 'pending' else 'approved' end
  from unnest(v_schools) s;
  perform campus_private.end_workflow();

  perform campus_private.audit(case when p_submit then 'submit_merchant_offer' else 'save_merchant_offer_draft' end,
    'offer', v_id, jsonb_build_object('title', v_title, 'deal_type', v_type));
  return v_id;
end;
$$;

notify pgrst, 'reload schema';
