-- Product scope: keep only Taipei City + New Taipei City schools active.
update public.universities
set is_active = false
where region not in ('台北市', '新北市', '臺北市')
  and is_active = true;

update public.universities
set is_active = true
where region in ('台北市', '新北市', '臺北市')
  and is_active = false;
