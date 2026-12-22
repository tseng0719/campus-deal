-- Make physical campus resources map-friendly.
-- Student pages show a map for items that have lat/lng, or a real-looking address
-- (resolved by Google Maps text search). Online / campus-wide services show no map.

-- 1) Seeded dual-Taipei items: turn the generic campus address into a place-specific one
--    ("{school}{facility} {campus address}") so the map points at the facility.
update public.campus_explore_items i
set
  address = u.name_zh
    || case regexp_replace(i.slug, '^[a-z]+-', '')
         when 'library' then '圖書館'
         when 'sports' then '體育館'
         when 'health' then '健康中心'
         when 'counseling' then '學生輔導中心'
         when 'sao' then '學務處'
         when 'dorm' then '學生宿舍'
       end
    || ' ' || i.address,
  updated_at = now()
from public.universities u
where u.id = i.university_id
  and u.slug <> 'fju'
  and regexp_replace(i.slug, '^[a-z]+-', '') in ('library', 'sports', 'health', 'counseling', 'sao', 'dorm')
  and i.slug like u.slug || '-%'
  and i.address not like u.name_zh || '%'
  and i.address <> ''
  and i.address not like '線上%';

-- 2) IT account service is online, not a place.
update public.campus_explore_items i
set address = '線上服務（資訊中心）', updated_at = now()
from public.universities u
where u.id = i.university_id
  and u.slug <> 'fju'
  and i.slug = u.slug || '-it-center';

-- 3) Fu Jen: library rooms are physical spaces inside the library.
update public.campus_explore_items i
set address = '輔仁大學圖書館 新北市新莊區中正路510號', updated_at = now()
from public.universities u
where u.id = i.university_id
  and u.slug = 'fju'
  and i.slug in ('fju-lib-discussion', 'fju-lib-studio', 'fju-lib-media-room')
  and coalesce(i.address, '') = '';

-- 4) Fu Jen indoor swimming pool (OpenStreetMap: 輔仁大學室內游泳池).
update public.campus_explore_items i
set lat = 25.0378573, lng = 121.4326634, updated_at = now()
from public.universities u
where u.id = i.university_id
  and u.slug = 'fju'
  and i.slug = 'fju-swimming-pool'
  and i.lat is null;
