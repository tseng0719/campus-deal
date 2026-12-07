-- Real, subject-matching covers for published FJU campus cards.
-- Photographs of other places are credited; they are not labeled as FJU facilities.

update public.campus_explore_items as i
set
  cover_image_url = v.cover,
  image_credit = v.credit
from (
  values
    ('fju-freedge', '/campus/fju/photos/fridge-share.jpg', 'Wikimedia Commons: Fat Rabbit RVA Community Fridge.jpg'),
    ('fju-office365', '/campus/fju/photos/logos/microsoft365.png', 'Wikimedia Commons: Microsoft 365 logo.svg'),
    ('fju-campus-software', '/campus/fju/photos/computer-lab.jpg', 'Wikimedia Commons: Nile.University Computer Laboratory 05.jpg'),
    ('fju-fitness-center', '/campus/fju/photos/fitness.jpg', 'Wikimedia Commons: New Drawsko Pomorskie Training Area Gym (7411444).jpg'),
    ('fju-swimming-pool', '/campus/fju/photos/pool.jpg', 'Wikimedia Commons: Swimming Pool lanes and starting blocks.jpg'),
    ('fju-clinic', '/campus/fju/photos/clinic.jpg', 'Wikimedia Commons: A waiting room at a medical healthcare clinic, doctor''s office, hospital.jpg'),
    ('fju-english-reward', '/campus/fju/photos/shelves-hove.jpg', 'Wikimedia Commons: Bookshelves in Hove Library 2025-08-20.jpg'),
    ('fju-super-easycard', '/campus/fju/photos/easycard.jpg', 'Wikimedia Commons: EasyCard 2019.JPG'),
    ('fju-hospital-discount', '/campus/fju/photos/hospital.jpg', 'Wikimedia Commons: Fu Jen Catholic University Hospital 20230504.jpg'),
    ('fju-lib-ieee', '/campus/fju/photos/logos/ieee.png', 'Wikimedia Commons: IEEE logo.svg'),
    ('fju-lib-sciencedirect', '/campus/fju/photos/logos/sciencedirect.png', 'Wikimedia Commons: ScienceDirect logo.svg'),
    ('fju-lib-wos', '/campus/fju/photos/logos/wos.png', 'Wikimedia Commons: Web of Science Logo 12.2023.svg'),
    ('fju-lib-jcr', '/campus/fju/photos/journals.jpg', 'Wikimedia Commons: Bookshelves in Faculty of Arts Library, Chulalongkorn University.jpg'),
    ('fju-lib-tej', '/campus/fju/photos/stocks.jpg', 'Wikimedia Commons: Electronic stock board in Yaesu, Tokyo 2007.jpg'),
    ('fju-lib-airiti', '/campus/fju/photos/shelves.jpg', 'Wikimedia Commons: Bookshelves in Faculty of Arts Library, Chulalongkorn University.jpg'),
    ('fju-lib-jstor', '/campus/fju/photos/logos/jstor.png', 'Wikimedia Commons: JSTOR wordmark.svg'),
    ('fju-lib-endnote', '/campus/fju/photos/endnote.jpg', 'Wikimedia Commons: Endnote X7.1 running on Windows 8.1.JPG'),
    ('fju-lib-turnitin', '/campus/fju/photos/logos/turnitin.png', 'Wikimedia Commons: Turnitin logo.svg'),
    ('fju-lib-hyread', '/campus/fju/photos/hyread.jpg', 'Wikimedia Commons: 2014TIBE Day6 Hall1 HYRead ebook 20140210.jpg'),
    ('fju-lib-udn', '/campus/fju/photos/newspaper.jpg', 'Wikimedia Commons: Person reading a newspaper (Unsplash).jpg'),
    ('fju-lib-iread', '/campus/fju/photos/ereader.jpg', 'Wikimedia Commons: Ereader.jpg'),
    ('fju-lib-pubu', '/campus/fju/photos/logos/pubu.jpg', 'Pubu official mark, static.pubu.tw'),
    ('fju-lib-kono', '/campus/fju/photos/magazines.jpg', 'Wikimedia Commons: Magazine stand in Agadir.jpg'),
    ('fju-lib-jove', '/campus/fju/photos/lab.jpg', 'Wikimedia Commons: Laboratory scientist conducts an experiment with a Rotary evaporator.jpg'),
    ('fju-lib-studio', '/campus/fju/photos/studio.jpg', 'Wikimedia Commons: Photo studio flash.jpg'),
    ('fju-lib-media-room', '/campus/fju/photos/edit-suite.jpg', 'Wikimedia Commons: Linear suite.jpg'),
    ('fju-lib-discussion', '/campus/fju/photos/discussion.jpg', 'Wikimedia Commons: Group Study at Cebu City Public Library.jpg'),
    ('fju-lib-interlibrary', '/campus/fju/fahy-library.jpg', '輔仁大學濟時樓'),
    ('fju-lib-instruction', '/campus/fju/fahy-library.jpg', '輔仁大學濟時樓')
) as v(slug, cover, credit)
where i.slug = v.slug;
