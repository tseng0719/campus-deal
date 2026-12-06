-- Campus Deal core schema reference migration
-- Applied on project pvxjutrbjabtovmggltu (tables already exist remotely).
-- Kept in-repo for documentation, local reset, and Vercel-linked environments.

-- Enums
do $$ begin
  create type public.user_role as enum ('student', 'merchant', 'admin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.student_verification_status as enum ('unverified', 'pending', 'verified', 'rejected');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.merchant_status as enum ('pending', 'approved', 'rejected', 'suspended');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.offer_status as enum ('draft', 'pending', 'approved', 'rejected', 'published', 'expired', 'archived');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.coupon_status as enum ('claimed', 'used', 'expired', 'cancelled');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.report_status as enum ('open', 'reviewing', 'resolved', 'dismissed');
exception when duplicate_object then null; end $$;

-- Helper: updated_at trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'admin'
  );
$$;

-- Secure claim: prevents oversell and unverified claims
create or replace function public.claim_coupon(p_offer_id uuid)
returns public.coupons
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_profile public.profiles;
  v_offer public.offers;
  v_coupon public.coupons;
  v_code text;
begin
  if v_uid is null then
    raise exception 'NOT_AUTHENTICATED';
  end if;

  select * into v_profile from public.profiles where id = v_uid for update;
  if v_profile.role <> 'student' or v_profile.student_status <> 'verified' then
    raise exception 'STUDENT_NOT_VERIFIED';
  end if;

  select * into v_offer from public.offers where id = p_offer_id for update;
  if v_offer.id is null or v_offer.status <> 'published' then
    raise exception 'OFFER_UNAVAILABLE';
  end if;
  if v_offer.ends_at < now() or v_offer.starts_at > now() then
    raise exception 'OFFER_NOT_IN_PERIOD';
  end if;
  if v_offer.stock_remaining <= 0 then
    raise exception 'OUT_OF_STOCK';
  end if;

  if exists (
    select 1 from public.coupons c
    where c.offer_id = p_offer_id and c.user_id = v_uid and c.status in ('claimed', 'used')
  ) then
    raise exception 'ALREADY_CLAIMED';
  end if;

  v_code := 'CD-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));

  insert into public.coupons (offer_id, user_id, code, status, expires_at)
  values (p_offer_id, v_uid, v_code, 'claimed', v_offer.ends_at)
  returning * into v_coupon;

  update public.offers
  set stock_remaining = stock_remaining - 1,
      claim_count = claim_count + 1
  where id = p_offer_id;

  return v_coupon;
end;
$$;

-- Secure redeem: prevents duplicate redemption
create or replace function public.redeem_coupon(p_code text)
returns public.redemptions
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_coupon public.coupons;
  v_offer public.offers;
  v_merchant public.merchants;
  v_redemption public.redemptions;
begin
  if v_uid is null then
    raise exception 'NOT_AUTHENTICATED';
  end if;

  select * into v_coupon
  from public.coupons
  where code = upper(trim(p_code))
  for update;

  if v_coupon.id is null then
    raise exception 'COUPON_NOT_FOUND';
  end if;
  if v_coupon.status <> 'claimed' then
    raise exception 'COUPON_NOT_CLAIMABLE';
  end if;
  if v_coupon.expires_at < now() then
    update public.coupons set status = 'expired' where id = v_coupon.id;
    raise exception 'COUPON_EXPIRED';
  end if;

  select * into v_offer from public.offers where id = v_coupon.offer_id;
  select * into v_merchant from public.merchants where id = v_offer.merchant_id;

  if v_merchant.owner_id <> v_uid and not public.is_admin() then
    raise exception 'NOT_MERCHANT_OWNER';
  end if;

  update public.coupons
  set status = 'used', used_at = now()
  where id = v_coupon.id;

  insert into public.redemptions (coupon_id, merchant_id, redeemed_by)
  values (v_coupon.id, v_merchant.id, v_uid)
  returning * into v_redemption;

  return v_redemption;
end;
$$;

revoke all on function public.claim_coupon(uuid) from public;
revoke all on function public.redeem_coupon(text) from public;
grant execute on function public.claim_coupon(uuid) to authenticated;
grant execute on function public.redeem_coupon(text) to authenticated;
