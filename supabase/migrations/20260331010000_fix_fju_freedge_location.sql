-- Fix FJU Food Sharing Fridge pin: it is in 樹德樓 (LW, Law School building) 1F LW110.
-- Coordinates match Google Maps place "輔仁大學法律學院（樹德樓）".
update public.campus_explore_items i
set
  lat = 25.0364473,
  lng = 121.4317892,
  address = '新北市新莊區中正路510號 輔仁大學 樹德樓一樓 LW110',
  updated_at = now()
from public.universities u
where u.id = i.university_id
  and u.slug = 'fju'
  and i.slug = 'fju-freedge';
