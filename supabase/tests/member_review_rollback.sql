do $$
declare
  student uuid := '33333333-3333-4333-8333-333333333303';
  merchant uuid := '33333333-3333-4333-8333-333333333301';
  admin uuid := '33333333-3333-4333-8333-333333333302';
  school_admin uuid := gen_random_uuid();
  category uuid := '22222222-2222-4222-8222-222222222205';
  school uuid := '11111111-1111-4111-8111-111111111101';
  campus_category uuid := '3f12a3df-5d70-40ae-8bef-c21931bef272';
  sid uuid;
  rejected_id uuid;
  revision_id uuid;
  published uuid;
  again uuid;
  campus_published uuid;
  offer_rows int;
  pending_public int;
  rejected_public int;
  other_visible int;
  notices int;
  role_blocked boolean := false;
  status_blocked boolean := false;
  revise_blocked boolean := false;
  favorite_blocked boolean := false;
  campus_super_blocked boolean := false;
  item_id uuid;
begin
  perform set_config('request.jwt.claim.sub', student::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', student, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';

  begin
    update public.profiles set role = 'super_admin' where id = student;
    role_blocked := not found;
  exception when others then
    role_blocked := true;
  end;

  insert into public.campus_resource_submissions (
    info_scope, offer_category_id, submitter_id, name_zh, provider_name,
    summary_zh, eligibility_zh, conditions_zh, how_to_use_zh, source_url, status
  ) values (
    'nationwide', category, student,
    '測試學生投稿請勿公開', '測試單位', '測試內容', '在學學生', '需看官方頁', '開啟官方連結',
    'https://example.com/campus-deal-test', 'pending'
  ) returning id into sid;

  select count(*) into pending_public
  from public.offers
  where title = '測試學生投稿請勿公開';

  begin
    update public.campus_resource_submissions set status = 'approved' where id = sid;
  exception when others then
    status_blocked := true;
  end;

  begin
    insert into public.campus_resource_submissions (
      info_scope, offer_category_id, submitter_id, name_zh, provider_name,
      summary_zh, eligibility_zh, conditions_zh, how_to_use_zh, source_url, status, revises_offer_id
    ) values (
      'nationwide', category, student,
      '惡意更新', '測試單位', '測試內容', '在學學生', '條件', '方式',
      'https://example.com/campus-deal-test', 'draft', '22222222-2222-4222-8222-222222222205'
    );
  exception when others then
    revise_blocked := true;
  end;

  perform set_config('request.jwt.claim.sub', merchant::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', merchant, 'role', 'authenticated')::text, true);
  select count(*) into other_visible from public.campus_resource_submissions where id = sid;
  begin
    insert into public.favorites (user_id, offer_id)
    select merchant, id from public.offers where status = 'published' limit 1;
  exception when others then
    favorite_blocked := true;
  end;

  perform set_config('request.jwt.claim.sub', admin::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', admin, 'role', 'authenticated')::text, true);
  published := public.admin_review_submission(sid, 'approved', '來源已核對', null, null);
  again := public.admin_review_submission(sid, 'approved', '再次點擊', null, null);
  select count(*) into offer_rows from public.offers where id = published and contribution_origin = 'student' and status = 'published';

  perform set_config('request.jwt.claim.sub', student::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', student, 'role', 'authenticated')::text, true);
  insert into public.campus_resource_submissions (
    info_scope, offer_category_id, submitter_id, name_zh, provider_name,
    summary_zh, eligibility_zh, conditions_zh, how_to_use_zh, source_url, status, revises_offer_id
  ) values (
    'nationwide', category, student,
    '測試學生投稿更新', '測試單位', '更新後內容', '在學學生', '需看官方頁', '開啟官方連結',
    'https://example.com/campus-deal-test', 'pending', published
  ) returning id into revision_id;

  insert into public.campus_resource_submissions (
    info_scope, university_id, campus_category_id, submitter_id, name_zh, provider_name,
    summary_zh, eligibility_zh, conditions_zh, how_to_use_zh, source_url, status
  ) values (
    'campus', school, campus_category, student,
    '測試校園投稿請勿公開', '圖書館', '自習室說明', '在學學生', '需學生身分', '到館使用',
    'https://example.com/campus-deal-campus', 'pending'
  ) returning id into item_id;

  insert into public.campus_resource_submissions (
    info_scope, offer_category_id, submitter_id, name_zh, provider_name,
    summary_zh, eligibility_zh, conditions_zh, how_to_use_zh, source_url, status
  ) values (
    'nationwide', category, student,
    '測試拒絕投稿請勿公開', '測試單位', '不應公開', '在學學生', '條件', '方式',
    'https://example.com/campus-deal-reject', 'pending'
  ) returning id into rejected_id;

  perform set_config('request.jwt.claim.sub', admin::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', admin, 'role', 'authenticated')::text, true);
  perform public.admin_review_submission(revision_id, 'revision_required', '請補充來源', null, null);
  perform set_config('request.jwt.claim.sub', student::text, true);
  update public.campus_resource_submissions
  set summary_zh = '補充後內容', status = 'pending'
  where id = revision_id;
  perform set_config('request.jwt.claim.sub', admin::text, true);
  perform public.admin_review_submission(revision_id, 'approved', '補充後通過', null, null);
  perform public.admin_review_submission(rejected_id, 'rejected', '資料不足', null, null);
  begin
    perform public.admin_review_submission(item_id, 'approved', '最高管理員不應審核校級投稿', null, null);
  exception when others then
    campus_super_blocked := true;
  end;
  if not campus_super_blocked then
    raise exception 'super admin reviewed a campus submission';
  end if;
  if (select status from public.campus_resource_submissions where id = item_id) <> 'pending' then
    raise exception 'super admin reviewed a campus submission';
  end if;

  insert into auth.users (id, instance_id, aud, role, email, raw_user_meta_data, raw_app_meta_data, created_at, updated_at)
  values (school_admin, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
          school_admin::text || '@campus-review.invalid', jsonb_build_object('display_name', 'campus-review'), '{}', now(), now());
  insert into public.profiles (id, display_name, role, university_id)
  values (school_admin, 'campus-review', 'university_admin', school)
  on conflict (id) do update set role = 'university_admin', university_id = school;

  perform set_config('request.jwt.claim.sub', school_admin::text, true);
  perform set_config('request.jwt.claims', json_build_object('sub', school_admin, 'role', 'authenticated')::text, true);
  campus_published := public.admin_review_submission(item_id, 'approved', '校園來源已核對', null, null);

  select count(*) into rejected_public from public.offers where title = '測試拒絕投稿請勿公開';
  select count(*) into notices
  from public.notifications
  where user_id = student and kind in ('submission_received', 'submission_approved', 'submission_revision', 'submission_rejected');

  if not role_blocked or not status_blocked or not revise_blocked or not favorite_blocked then
    raise exception 'guard failed %', json_build_object('role', role_blocked, 'status', status_blocked, 'revise', revise_blocked, 'favorite', favorite_blocked);
  end if;
  if pending_public <> 0 or other_visible <> 0 or offer_rows <> 1 or published is distinct from again or rejected_public <> 0 then
    raise exception 'publish failed %', json_build_object('pending_public', pending_public, 'other_visible', other_visible, 'offer_rows', offer_rows, 'same', published = again, 'rejected_public', rejected_public);
  end if;
  if campus_published is null or notices < 4 then
    raise exception 'notify failed %', json_build_object('campus', campus_published, 'notices', notices);
  end if;
  if (select title from public.offers where id = published) <> '測試學生投稿更新' then
    raise exception 'merge update missed';
  end if;
  if (select status from public.campus_explore_items where id = campus_published) <> 'published' then
    raise exception 'campus publish missed';
  end if;

  raise exception 'TEST_OK %', json_build_object(
    'published', published,
    'campus', campus_published,
    'notices', notices,
    'offer_rows', offer_rows
  );
end $$;
