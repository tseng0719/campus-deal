-- Role and review workflow checks.
-- Run in the Supabase SQL Editor after 20261228010000_super_admin_role.sql.
-- Everything happens inside one block that always raises at the end, so no test
-- data is kept. Success looks like: ERROR: TEST_OK ...

do $$
declare
  fju uuid := '11111111-1111-4111-8111-111111111101';
  ntu uuid := '11111111-1111-4111-8111-111111111102';
  cat uuid;
  sup uuid := gen_random_uuid();
  sa_fju uuid := gen_random_uuid();
  sa_ntu uuid := gen_random_uuid();
  st_fju uuid := gen_random_uuid();
  st_ntu uuid := gen_random_uuid();
  st_new uuid := gen_random_uuid();
  m1 uuid := gen_random_uuid();
  m2 uuid := gen_random_uuid();
  uid uuid;
  mer1 uuid;
  mer2 uuid;
  v_fju uuid;
  v_ntu uuid;
  deal uuid;
  partner uuid;
  code text;
  payload jsonb;
  passed text[] := '{}';
  n int;
  blocked boolean;
begin
  select id into cat from public.categories order by sort_order limit 1;

  foreach uid in array array[sup, sa_fju, sa_ntu, st_fju, st_ntu, st_new, m1, m2] loop
    insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, raw_app_meta_data, created_at, updated_at)
    values (uid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
            uid::text || '@roles-test.invalid', jsonb_build_object('display_name', 'roles-test'), '{}', now(), now());
    insert into public.profiles (id, display_name) values (uid, 'roles-test') on conflict (id) do nothing;
  end loop;

  update public.profiles set role = 'super_admin', university_id = null where id = sup;
  update public.profiles set role = 'university_admin', university_id = fju where id = sa_fju;
  update public.profiles set role = 'university_admin', university_id = ntu where id = sa_ntu;
  update public.profiles set role = 'student', student_status = 'unverified', university_id = fju where id in (st_fju, st_new);
  update public.profiles set role = 'student', student_status = 'unverified', university_id = ntu where id = st_ntu;
  update public.profiles set role = 'merchant', university_id = null where id in (m1, m2);

  insert into public.merchants (owner_id, name, slug, category_id, short_description, description, address, city, status)
  values (m1, 'roles-test-1', 'roles-test-' || m1, cat, '', '', '', '', 'pending') returning id into mer1;
  insert into public.merchants (owner_id, name, slug, category_id, short_description, description, address, city, status)
  values (m2, 'roles-test-2', 'roles-test-' || m2, cat, '', '', '', '', 'pending') returning id into mer2;


  -- 1. Merchant qualification
  perform set_config('request.jwt.claim.sub', sa_fju::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', sa_fju, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  blocked := false;
  begin perform public.admin_review_merchant(mer1, 'approved', ''); exception when others then blocked := true; end;
  if not blocked then raise exception 'FAIL school admin approved a merchant'; end if;
  passed := passed || 'school admin cannot approve merchants'::text;

  perform set_config('request.jwt.claim.sub', sup::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', sup, 'role', 'authenticated')::text, true);
  perform public.admin_review_merchant(mer1, 'approved', '');
  perform public.admin_review_merchant(mer2, 'approved', '');

  -- 2. Student verification scope
  perform set_config('request.jwt.claim.sub', st_fju::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', st_fju, 'role', 'authenticated')::text, true);
  insert into public.student_verifications (user_id, university_id, document_path, student_id_number, note, status)
  values (st_fju, fju, st_fju || '/student-docs/test', 'T001', '', 'pending') returning id into v_fju;

  perform set_config('request.jwt.claim.sub', st_ntu::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', st_ntu, 'role', 'authenticated')::text, true);
  insert into public.student_verifications (user_id, university_id, document_path, student_id_number, note, status)
  values (st_ntu, ntu, st_ntu || '/student-docs/test', 'T002', '', 'pending') returning id into v_ntu;

  perform set_config('request.jwt.claim.sub', sa_fju::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', sa_fju, 'role', 'authenticated')::text, true);
  select count(*) into n from public.student_verifications where id = v_ntu;
  if n <> 0 then raise exception 'FAIL school admin can read another school''s verification'; end if;
  blocked := false;
  begin perform public.admin_review_student_verification(v_ntu, 'verified', ''); exception when others then blocked := true; end;
  if not blocked then raise exception 'FAIL school admin reviewed another school''s student'; end if;
  passed := passed || 'school admin cannot review other schools'::text;
  perform public.admin_review_student_verification(v_fju, 'verified', '');

  perform set_config('request.jwt.claim.sub', sup::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', sup, 'role', 'authenticated')::text, true);
  perform public.admin_review_student_verification(v_ntu, 'verified', '');
  passed := passed || 'super admin reviews any school'::text;

  -- 3. General merchant deal
  payload := jsonb_build_object(
    'deal_type', 'merchant_deal', 'title', 'roles-test deal', 'discount_label', '9折',
    'description', 'test', 'category_id', cat, 'starts_at', now() - interval '1 day',
    'ends_at', now() + interval '7 days', 'stock_total', 5, 'terms', jsonb_build_array('test'),
    'partnership_unit', '學生會');

  perform set_config('request.jwt.claim.sub', m1::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', m1, 'role', 'authenticated')::text, true);
  deal := public.save_merchant_offer(null, payload, array[fju, ntu], true);

  perform set_config('request.jwt.claim.sub', st_fju::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', st_fju, 'role', 'authenticated')::text, true);
  select count(*) into n from public.offers where id = deal;
  if n <> 0 then raise exception 'FAIL unreviewed offer is visible'; end if;
  passed := passed || 'unreviewed offer hidden'::text;

  perform set_config('request.jwt.claim.sub', m2::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', m2, 'role', 'authenticated')::text, true);
  blocked := false;
  begin perform public.save_merchant_offer(deal, payload, '{}', true); exception when others then blocked := true; end;
  if not blocked then raise exception 'FAIL merchant edited another merchant''s offer'; end if;
  passed := passed || 'merchant cannot edit other offers'::text;

  perform set_config('request.jwt.claim.sub', sa_fju::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', sa_fju, 'role', 'authenticated')::text, true);
  blocked := false;
  begin perform public.review_merchant_deal(deal, 'approved', ''); exception when others then blocked := true; end;
  if not blocked then raise exception 'FAIL school admin reviewed a merchant deal'; end if;

  perform set_config('request.jwt.claim.sub', sup::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', sup, 'role', 'authenticated')::text, true);
  perform public.review_merchant_deal(deal, 'approved', '');

  perform set_config('request.jwt.claim.sub', st_new::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', st_new, 'role', 'authenticated')::text, true);
  select count(*) into n from public.offers where id = deal;
  if n <> 1 then raise exception 'FAIL approved merchant deal is not public'; end if;
  blocked := false;
  begin perform public.claim_coupon(deal); exception when others then blocked := sqlerrm = 'STUDENT_NOT_VERIFIED'; end;
  if not blocked then raise exception 'FAIL unverified student claimed a coupon'; end if;
  passed := passed || 'unverified student cannot claim'::text;

  perform set_config('request.jwt.claim.sub', st_fju::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', st_fju, 'role', 'authenticated')::text, true);
  code := (public.claim_coupon(deal)).code;
  perform set_config('request.jwt.claim.sub', st_ntu::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', st_ntu, 'role', 'authenticated')::text, true);
  perform public.claim_coupon(deal);
  passed := passed || 'merchant deal needs one review for all schools'::text;

  -- 4. Redemption
  perform set_config('request.jwt.claim.sub', m2::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', m2, 'role', 'authenticated')::text, true);
  blocked := false;
  begin perform public.redeem_coupon(code); exception when others then blocked := sqlerrm = 'NOT_MERCHANT_OWNER'; end;
  if not blocked then raise exception 'FAIL another merchant redeemed the coupon'; end if;
  passed := passed || 'merchant cannot redeem other coupons'::text;

  perform set_config('request.jwt.claim.sub', m1::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', m1, 'role', 'authenticated')::text, true);
  perform public.redeem_coupon(code);
  blocked := false;
  begin perform public.redeem_coupon(code); exception when others then blocked := sqlerrm = 'COUPON_NOT_CLAIMABLE'; end;
  if not blocked then raise exception 'FAIL coupon redeemed twice'; end if;
  passed := passed || 'no double redemption'::text;

  -- 5. Campus partnership
  partner := public.save_merchant_offer(null, payload || '{"deal_type":"campus_partnership"}', array[fju, ntu], true);

  perform set_config('request.jwt.claim.sub', sa_fju::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', sa_fju, 'role', 'authenticated')::text, true);
  blocked := false;
  begin perform public.review_campus_partnership(partner, ntu, 'approved', ''); exception when others then blocked := true; end;
  if not blocked then raise exception 'FAIL school admin confirmed another school''s partnership'; end if;
  perform public.review_campus_partnership(partner, fju, 'approved', '');

  perform set_config('request.jwt.claim.sub', st_ntu::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', st_ntu, 'role', 'authenticated')::text, true);
  blocked := false;
  begin perform public.claim_coupon(partner); exception when others then blocked := sqlerrm = 'SCHOOL_NOT_ELIGIBLE'; end;
  if not blocked then raise exception 'FAIL unconfirmed school student claimed a partnership'; end if;

  perform set_config('request.jwt.claim.sub', sa_ntu::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', sa_ntu, 'role', 'authenticated')::text, true);
  perform public.review_campus_partnership(partner, ntu, 'approved', '');

  perform set_config('request.jwt.claim.sub', st_ntu::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', st_ntu, 'role', 'authenticated')::text, true);
  perform public.claim_coupon(partner);
  passed := passed || 'each school confirms its own partnership'::text;

  execute 'reset role';
  raise exception 'TEST_OK %', array_to_string(passed, '; ');
end $$;
