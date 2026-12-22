-- LINE Messaging binding + coupon expiry reminder helper

alter table public.profiles
  add column if not exists line_user_id text,
  add column if not exists line_linked_at timestamptz;

create unique index if not exists profiles_line_user_id_uidx
  on public.profiles (line_user_id)
  where line_user_id is not null;

comment on column public.profiles.line_user_id is
  'LINE userId from Messaging / Login; used for push notifications';

-- Allow members to bind / unbind their own LINE id (not other profile fields via this path).
create or replace function public.link_line_account(p_line_user_id text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'NOT_AUTHENTICATED';
  end if;
  if p_line_user_id is null or length(trim(p_line_user_id)) = 0 then
    raise exception 'LINE_USER_REQUIRED';
  end if;
  if exists (
    select 1 from public.profiles
    where line_user_id = trim(p_line_user_id)
      and id <> v_uid
  ) then
    raise exception 'LINE_ALREADY_LINKED';
  end if;
  update public.profiles
  set line_user_id = trim(p_line_user_id),
      line_linked_at = now(),
      updated_at = now()
  where id = v_uid;
end;
$$;

create or replace function public.unlink_line_account()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'NOT_AUTHENTICATED';
  end if;
  update public.profiles
  set line_user_id = null,
      line_linked_at = null,
      updated_at = now()
  where id = auth.uid();
end;
$$;

revoke all on function public.link_line_account(text) from public;
revoke all on function public.unlink_line_account() from public;
grant execute on function public.link_line_account(text) to authenticated;
grant execute on function public.unlink_line_account() to authenticated;

-- Insert in-app notifications for coupons expiring within 48 hours (idempotent per day).
create or replace function public.notify_expiring_coupons()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  inserted integer := 0;
begin
  with due as (
    select
      c.id as coupon_id,
      c.user_id,
      c.expires_at,
      o.title as offer_title
    from public.coupons c
    join public.offers o on o.id = c.offer_id
    where c.status = 'claimed'
      and c.expires_at > now()
      and c.expires_at <= now() + interval '48 hours'
  ),
  missing as (
    select d.*
    from due d
    where not exists (
      select 1
      from public.notifications n
      where n.user_id = d.user_id
        and n.kind = 'coupon_expiring'
        and n.href = '/student/coupons'
        and n.body_zh like '%' || d.coupon_id::text || '%'
        and n.created_at::date = now()::date
    )
  ),
  ins as (
    insert into public.notifications (user_id, kind, title_zh, title_en, body_zh, body_en, href)
    select
      m.user_id,
      'coupon_expiring',
      '優惠券即將到期',
      'Coupon expiring soon',
      '「' || coalesce(m.offer_title, '優惠') || '」將於 ' ||
        to_char(m.expires_at at time zone 'Asia/Taipei', 'YYYY-MM-DD HH24:MI') ||
        ' 到期（' || m.coupon_id::text || '）',
      'Your coupon for "' || coalesce(m.offer_title, 'offer') || '" expires at ' ||
        to_char(m.expires_at at time zone 'Asia/Taipei', 'YYYY-MM-DD HH24:MI') ||
        ' (' || m.coupon_id::text || ')',
      '/student/coupons'
    from missing m
    returning 1
  )
  select count(*)::integer into inserted from ins;
  return inserted;
end;
$$;

revoke all on function public.notify_expiring_coupons() from public;
grant execute on function public.notify_expiring_coupons() to service_role;
-- Allow the Next.js cron route (authenticated admin or bearer secret) via service path;
-- also grant to authenticated so an admin-triggered refresh can run if needed.
grant execute on function public.notify_expiring_coupons() to authenticated;
