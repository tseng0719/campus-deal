-- Align campus-deal categories with admin-curated public benefits,
-- then seed Fu Jen verified public deals (drafts for items still pending confirmation).

-- 1) Category taxonomy for campus deals
insert into public.campus_explore_categories (slug, name_zh, name_en, sort_order)
values
  ('food', '餐飲好康', 'Food Deals', 1),
  ('learning', '學習資源', 'Learning Resources', 2),
  ('life', '生活購物', 'Campus Life & Shopping', 3),
  ('leisure', '運動休閒', 'Sports & Recreation', 4),
  ('health', '醫療保健', 'Health Care', 5),
  ('travel', '交通出行', 'Transport', 6),
  ('fashion', '服飾購物', 'Fashion', 7),
  ('tech', '數位科技', 'Tech', 8)
on conflict (slug) do update
set
  name_zh = excluded.name_zh,
  name_en = excluded.name_en,
  sort_order = excluded.sort_order;

update public.campus_explore_categories
set name_zh = '餐飲好康', name_en = 'Food Deals', sort_order = 1
where slug = 'food';

update public.campus_explore_categories
set name_zh = '學習資源', name_en = 'Learning Resources', sort_order = 2
where slug = 'learning';

update public.campus_explore_categories
set name_zh = '生活購物', name_en = 'Campus Life & Shopping', sort_order = 3
where slug = 'life';

update public.campus_explore_categories
set name_zh = '運動休閒', name_en = 'Sports & Recreation', sort_order = 4
where slug = 'leisure';

update public.campus_explore_categories
set name_zh = '醫療保健', name_en = 'Health Care', sort_order = 5
where slug = 'health';

update public.campus_explore_categories
set name_zh = '交通出行', name_en = 'Transport', sort_order = 6
where slug = 'travel';

-- 2) Seed / refresh FJU public deals
with
  uni as (
    select id from public.universities where slug = 'fju' limit 1
  ),
  cats as (
    select slug, id from public.campus_explore_categories
  ),
  payload as (
    select * from (
      values
      -- Published: Food Sharing Fridge
      (
        'fju-freedge',
        'food',
        '輔大食享冰箱',
        'FJU Food Sharing Fridge',
        '上課日下午於樹德樓 LW110 免費發放食物與不定期生活物資。',
        $d$輔大食享冰箱由社科院 USR、耶穌會使命特色發展室等單位共同推動。上課日可於樹德樓一樓 LW110 領取麵包、便當、鮮奶等物資，有時也會出現生活用品。實際開門時間與當日品項以 Instagram（@fju_freedge）與 Facebook「輔大惜食分享平台」公告為準。此為校方公開福利資訊整理，非 Campus Deal 合作商家折扣。$d$,
        '新北市新莊區中正路510號 輔仁大學 樹德樓一樓 LW110',
        '上課日下午（實際時間以 FB／IG／現場為準）',
        'https://www.social.fju.edu.tw/l/usr7/',
        '2026-12-07'::date,
        '免費',
        '全校教職員工生（公開說明亦歡迎有需要者依公告領取）',
        '上課日至樹德樓 LW110；先確認 IG／FB 當日開放與物資。常見先到先得。',
        '比照學校作息；寒暑假／活動日可能暫停，以官方公告為準',
        '輔大食享冰箱',
        'public_info',
        '食享冰箱 免費 惜食 便當 麵包 輔大 LW110',
        '/campus/fju/freedge-usr-banner.png',
        'published',
        '[{"label":"社科院 USR 公告","url":"https://www.social.fju.edu.tw/l/usr7/"},{"label":"耶穌會使命室","url":"https://jmomission.fju.edu.tw/"},{"label":"Instagram @fju_freedge","url":"https://www.instagram.com/fju_freedge/"}]'::jsonb
      ),
      -- Published: Office 365
      (
        'fju-office365',
        'learning',
        'Office 365 教育版',
        'Office 365 Education',
        '在校生可開通學校提供的 Office 365 教育版帳號（學號@cloud.fju.edu.tw）。',
        $d$輔大為在校教職生開設 Office 365 教育版帳號。自 2026 年 2 月 1 日起帳號格式為「學號@cloud.fju.edu.tw」。首次使用、忘記或變更密碼請至校方 Office365 服務說明頁完成設定，再登入 office.com 使用。離校後約 30 天帳號與資料會刪除；容量與服務內容可能依微軟與校方政策調整。此為公開校園資源資訊，非平台核銷券。$d$,
        '線上服務（帳號問題洽資訊中心網路組）',
        '全年（在學期間）',
        'https://www.net.fju.edu.tw/office365/',
        '2026-12-07'::date,
        '教育版免費開通',
        '輔仁大學在校教職員工生',
        '至校方 Office365 服務頁設定密碼後，以 學號@cloud.fju.edu.tw 登入 office.com。',
        '在學期間有效；離校後約 30 天刪除',
        '輔大 Office 365',
        'public_info',
        'Office 365 Microsoft Teams 雲端 教育版 輔大',
        '/illustrations/learning.jpg',
        'published',
        '[{"label":"Office365 服務說明","url":"https://www.net.fju.edu.tw/office365/"},{"label":"資訊中心公告","url":"https://cc.fju.edu.tw/newsDetail.jsp?newsClassID=12&newsID=567"}]'::jsonb
      ),
      -- Published: Campus shared software / Microsoft activation
      (
        'fju-campus-software',
        'learning',
        '校園共享軟體與微軟授權',
        'Campus Software & Microsoft Licensing',
        '以輔大單一帳號驗證下載學校授權軟體；在校生可依規定啟用微軟產品。',
        $d$資訊中心提供校園共享軟體下載：學生以 LDAP 單一帳號驗證後可下載被授權軟體（不提供光碟借用）。另有微軟在校學生授權啟用說明，涵蓋 Windows／Office 等產品，請依資訊中心最新授權與使用規範安裝。此為校方公開資源整理，實際可下載清單與授權範圍以登入後系統顯示為準。$d$,
        '線上服務（資訊中心）',
        '依資訊中心服務時間與授權期間',
        'https://cc.fju.edu.tw/siteSearchInfo/539',
        '2026-12-07'::date,
        '校園授權',
        '輔仁大學在校學生／教職員（依各軟體授權）',
        '以單一帳號登入校園共享軟體系統下載；微軟啟用依資訊中心說明操作。',
        '依各軟體承租／授權期間',
        '輔大資訊中心',
        'public_info',
        '共享軟體 Windows Office 微軟 授權 資訊中心 輔大',
        '/illustrations/tech.jpg',
        'published',
        '[{"label":"校園共享軟體說明","url":"https://cc.fju.edu.tw/siteSearchInfo/539"},{"label":"共享軟體下載","url":"https://www.net.fju.edu.tw/main/14/"}]'::jsonb
      ),
      -- Published: Fitness center (price confirmed on PEO page)
      (
        'fju-fitness-center',
        'leisure',
        '文德體適能中心',
        'Wende Fitness Center',
        '本校師生單次入場 30 元、一學期會員 800 元，憑有效學生證／教職員證入場。',
        $d$文德體適能中心位於文德學苑 B1（WD-001）。體育室現行說明：週一至週五中午場 12:10–13:30、下午場 15:40–21:00（週三下午場提前 13:40–15:40），上課時段原則無法提前入場。單次入場 30 元、一學期會員 800 元；請憑本校有效學生證／教職員證、自備毛巾、著正式運動服裝及運動鞋襪。停班停課或放假不開放，詳細規定以體育室官網為準。此為公開校園福利資訊，非平台合作折扣。$d$,
        '新北市新莊區中正路510號 輔仁大學 文德學苑 B1 體適能中心',
        '週一至週五 12:10–13:30、15:40–21:00（週三下午場 13:40–15:40）；停課放假不開放',
        'https://peo.fju.edu.tw/aboutFju.jsp?labelID=31',
        '2026-12-07'::date,
        '單次 30／學期 800',
        '本校有效學生證／教職員證持有人',
        '親洽文德學苑 B1 體適能中心櫃台繳費並過卡入場。',
        '依本校行事曆作息；學期規定以體育室公告為準',
        '文德體適能中心',
        'public_info',
        '健身房 體適能 文德 運動 輔大 800 30',
        '/illustrations/leisure.jpg',
        'published',
        '[{"label":"體育室現行說明","url":"https://peo.fju.edu.tw/aboutFju.jsp?labelID=31"}]'::jsonb
      ),
      -- Published: Swimming pool
      (
        'fju-swimming-pool',
        'leisure',
        '輔大游泳池（大一福利）',
        'FJU Swimming Pool',
        '大一學生可憑大一學生證不限次數入場；大二以上須另辦泳證。',
        $d$依體育室現行說明：大一學生在學期間均可憑大一學生證不限次數入場使用游泳池；大二（含）以上學生每學期須繳費辦理游泳證。入場請親洽游泳池櫃台。收費辦法與使用情形公告請見體育室官網。此為公開校園福利資訊，實際規定以體育室最新公告為準。$d$,
        '新北市新莊區中正路510號 輔仁大學游泳池',
        '請洽游泳池櫃台／體育室公告',
        'https://peo.fju.edu.tw/aboutFju.jsp?labelID=31',
        '2026-12-07'::date,
        '大一免費入場',
        '大一：憑大一學生證；大二以上：須辦理泳證',
        '親洽游泳池櫃台；大一出示學生證，其他年級依規定繳費辦證。',
        '依體育室收費辦法與學期公告',
        '輔大游泳池',
        'public_info',
        '游泳池 大一 泳證 體育室 輔大',
        '/illustrations/leisure.jpg',
        'published',
        '[{"label":"體育室現行說明","url":"https://peo.fju.edu.tw/aboutFju.jsp?labelID=31"}]'::jsonb
      ),
      -- Published: Clinic
      (
        'fju-clinic',
        'health',
        '輔大診所掛號優惠',
        'FJU Clinic Registration Discount',
        '憑有效輔大學生證享掛號費 NT$50，診所位於國璽樓一樓。',
        $d$依 114 學年度新生手冊記載，輔大診所位於國璽樓一樓，持有效輔大學生證可享掛號費優惠（手冊載明 NT$50）。就醫時請主動出示學生證，並以現場櫃台公告為準。此為校方公開資訊整理，非 Campus Deal 醫療合作方案。$d$,
        '新北市新莊區中正路510號 輔仁大學 國璽樓一樓',
        '依診所門診時間',
        'https://fren.fju.edu.tw/webfile/webdate/img_20250811085939.pdf',
        '2026-12-07'::date,
        '掛號費 NT$50',
        '持有效輔大學生證者',
        '就醫時出示有效學生證，依櫃台辦理掛號。',
        '依診所與校方最新公告',
        '輔大診所',
        'public_info',
        '診所 掛號 國璽樓 醫療 輔大',
        '/illustrations/life.jpg',
        'published',
        '[{"label":"114 學年度新生手冊","url":"https://fren.fju.edu.tw/webfile/webdate/img_20250811085939.pdf"}]'::jsonb
      ),
      -- Published: English test reward
      (
        'fju-english-reward',
        'learning',
        '學生英文檢測獎勵',
        'English Proficiency Reward',
        '符合指定英檢成績與申請條件，可申請新台幣 1,000 元獎勵。',
        $d$校方公開說明：報考培力英檢且「聽說讀寫」任兩項成績達 CEFR B2 者，可申請「學生英文檢測獎勵」新台幣 1,000 元。獎勵金依計畫經費與實際執行情形辦理；各學院獎勵不得與校級獎勵重複申請。詳細申請條件與時程請以教務處雙語教育中心／學生手札最新公告為準。$d$,
        '線上／校內申請（依公告）',
        '依各梯次與申請公告',
        'https://www.fju.edu.tw/file/letters/P51.pdf',
        '2026-12-07'::date,
        '獎勵 1,000 元',
        '符合指定英檢成績與申請條件之在校生',
        '達標後依雙語教育中心／校方公告流程提出申請。',
        '依計畫經費與當期公告',
        '輔大雙語教育中心',
        'public_info',
        '英檢 培力 獎勵金 B2 英語 輔大',
        '/illustrations/learning.jpg',
        'published',
        '[{"label":"學生手札","url":"https://www.fju.edu.tw/file/letters/P51.pdf"},{"label":"115-1 培力英檢公告","url":"https://www.net.fju.edu.tw/main/04v2/s_news.php?id=aZNrvdNEVdQ&keyword&part=0&sel=1"}]'::jsonb
      ),
      -- Published: Super EasyCard (refresh)
      (
        'fju-super-easycard',
        'life',
        '超級悠遊卡學生證',
        'Super EasyCard Student ID',
        '114 學年度起新生導入；曾有新戶優惠與合作通路消費回饋活動。',
        $d$輔大導入「超級悠遊卡學生證」，新生可依官方說明取得新戶相關優惠，並於合作通路享回饋活動。實際資格、推薦碼時效、回饋上限與商店清單請以悠遊卡／校方最新公告為準。此為學生證生活優惠資訊整理，非 Campus Deal 自行提供的折扣。$d$,
        '新北市新莊區中正路510號（學生證相關服務依校方公告）',
        '依校方與悠遊卡公告',
        'https://www.fju.edu.tw/focusDetail.jsp?focusClassID=3&focusID=2732',
        '2026-12-07'::date,
        '學生證回饋',
        '輔仁大學在學學生（依校方與悠遊卡資格）',
        '依校方公告申辦／啟用學生證悠遊卡功能，於合作通路消費或依新生說明領取優惠。',
        '依校方與悠遊卡最新公告',
        '輔大超級悠遊卡學生證',
        'public_info',
        '悠遊卡 學生證 回饋 輔大 支付',
        '/campus/fju/gate-main.jpg',
        'published',
        '[{"label":"校方公告","url":"https://www.fju.edu.tw/focusDetail.jsp?focusClassID=3&focusID=2732"}]'::jsonb
      ),
      -- Draft: convenience stores (need confirm current outlets)
      (
        'fju-campus-convenience',
        'life',
        '校內便利商店學生折扣',
        'Campus Convenience Store Discount',
        '114 學年度新生手冊記載憑學生證享九折；現行適用門市待確認。',
        $d$新生手冊曾記載校內便利商店憑學生證九折。上架前需向現行門市或生輔／總務單位確認是否延續、適用店家與排除品項。目前先以草稿保存，查證完成後再公開。$d$,
        '輔仁大學校內便利商店（門市待確認）',
        '依各門市營業時間',
        'https://fren.fju.edu.tw/webfile/webdate/img_20250811085939.pdf',
        '2026-12-07'::date,
        '學生證九折（待確認）',
        '持有效輔大學生證者（待確認）',
        '出示學生證結帳（待向門市核實）。',
        '待確認是否延續',
        '校內便利商店',
        'public_info',
        '超商 便利商店 九折 學生證 輔大',
        '/illustrations/life.jpg',
        'draft',
        '[{"label":"114 學年度新生手冊","url":"https://fren.fju.edu.tw/webfile/webdate/img_20250811085939.pdf"}]'::jsonb
      ),
      -- Draft: foodpanda x student association
      (
        'fju-foodpanda-sa',
        'food',
        'foodpanda × 輔大學生會',
        'foodpanda × FJU SA',
        '繳交會費會員可申請學生帳號，公告載明 69 折 × 2 次與 PandaPro 試用；上架前待學生會核實。',
        $d$公開轉載資訊指出：輔大學生會會員可申請 foodpanda 學生帳號，優惠碼 goodmeal，公告期限至 2026/12/31、數量有限，另有 PandaPro 免費試用方案。目前來源為學生會貼文轉載，建議向學生會核實後再上架，避免資訊過期或資格不符。$d$,
        '線上申請（foodpanda／學生會表單）',
        '依申請與外送服務時間',
        'https://fjusa.org/',
        '2026-12-07'::date,
        '69 折 × 2（待核實）',
        '繳交會費之輔大學生會會員（待核實）',
        '依學生會公告申請學生帳號；優惠碼據載為 goodmeal。',
        '轉載資訊載至 2026/12/31；數量有限，待核實',
        'foodpanda × 輔大學生會',
        'public_info',
        'foodpanda 熊貓 學生會 外送 69折 goodmeal',
        '/illustrations/food.jpg',
        'draft',
        '[{"label":"輔仁大學學生會","url":"https://fjusa.org/"},{"label":"學生帳號申請表","url":"https://forms.gle/7NcMSev5C9uocYqQ8"}]'::jsonb
      ),
      -- Draft: affiliated hospital
      (
        'fju-hospital-discount',
        'health',
        '輔大附設醫院學生優惠',
        'FJU Hospital Student Discount',
        '校方過往資料記載在校生掛號費八折、病房差額費九折；最新收費待院方確認。',
        $d$校方歷史資料曾記載：在校生於輔大附設醫院就醫可享掛號費八折、病房差額費九折，需主動出示學生證。金額與適用範圍可能調整，上架前請向院方確認現行規定。$d$,
        '天主教輔仁大學附設醫院',
        '依醫院門診時間',
        'https://www.management.fju.edu.tw/zh-tw/down.php?hFFile=menu01671260976.pdf',
        '2026-12-07'::date,
        '掛號八折（待確認）',
        '輔仁大學在校生（待院方確認）',
        '就醫時主動出示學生證（待確認）。',
        '待院方確認現行收費',
        '輔大附設醫院',
        'public_info',
        '附設醫院 掛號 八折 醫療 輔大',
        '/illustrations/life.jpg',
        'draft',
        '[{"label":"校方歷史資料","url":"https://www.management.fju.edu.tw/zh-tw/down.php?hFFile=menu01671260976.pdf"}]'::jsonb
      ),
      -- Draft: hospital B1 food court
      (
        'fju-hospital-b1-food',
        'food',
        '輔醫 B1 美食街學生折扣',
        'Hospital B1 Food Court',
        '新生手冊記載持學生證可享折扣，但未列出各店比例與條件。',
        $d$114 學年度新生手冊提及輔醫地下室美食街持學生證可享折扣，惟未詳列店家與折扣比例。建議逐店確認或待校方／院方補充後再上架。$d$,
        '輔大附設醫院 B1 美食街',
        '依各店營業時間',
        'https://fren.fju.edu.tw/webfile/webdate/img_20250811085939.pdf',
        '2026-12-07'::date,
        '學生折扣（細節待確認）',
        '持有效輔大學生證者（待確認）',
        '出示學生證結帳（各店條件待確認）。',
        '待確認各店折扣',
        '輔醫 B1 美食街',
        'public_info',
        '美食街 輔醫 B1 早餐 學生證',
        '/illustrations/food.jpg',
        'draft',
        '[{"label":"114 學年度新生手冊","url":"https://fren.fju.edu.tw/webfile/webdate/img_20250811085939.pdf"}]'::jsonb
      ),
      -- Draft: GEPT free exam (115-1 cohort ended)
      (
        'fju-gept-free',
        'learning',
        '培力英檢免費報考',
        'GEPT Free Exam Sessions',
        '校方不定期開放免費報考名額；115-1 梯次已結束，待下梯公告再上架。',
        $d$115-1 培力英檢曾自 2026/09/11 起開放免費報名，額滿或至 9/16 截止，考試日為 10/17、11/21。雙語計畫參與學院學生優先。此梯次報名已結束，先以草稿保存，待下一梯次官方公告後再公開。$d$,
        '依雙語教育中心公告考場',
        '依各梯次公告',
        'https://www.net.fju.edu.tw/main/04v2/s_news.php?id=aZNrvdNEVdQ&keyword&part=0&sel=1',
        '2026-12-07'::date,
        '免費報考（待下梯）',
        '在校生（雙語計畫學院優先，依當梯公告）',
        '依當梯次公告於期限內線上報名。',
        '115-1 梯次已結束；待下梯開放',
        '培力英檢',
        'public_info',
        '培力英檢 免費 雙語 英語檢定 輔大',
        '/illustrations/learning.jpg',
        'draft',
        '[{"label":"115-1 公告","url":"https://www.net.fju.edu.tw/main/04v2/s_news.php?id=aZNrvdNEVdQ&keyword&part=0&sel=1"}]'::jsonb
      )
    ) as v(
      slug,
      category_slug,
      name_zh,
      name_en,
      summary_zh,
      description_zh,
      address,
      open_hours,
      source_url,
      verified_at,
      discount_label,
      eligibility_zh,
      how_to_use_zh,
      period_note_zh,
      brand_name_zh,
      deal_kind,
      search_text,
      cover_image_url,
      status,
      official_links
    )
  )
insert into public.campus_explore_items (
  university_id,
  category_id,
  slug,
  name_zh,
  name_en,
  summary_zh,
  description_zh,
  address,
  open_hours,
  source_url,
  verified_at,
  price_range,
  discount_label,
  eligibility_zh,
  how_to_use_zh,
  period_note_zh,
  brand_name_zh,
  deal_kind,
  search_text,
  cover_image_url,
  image_credit,
  status,
  official_links,
  updated_at
)
select
  uni.id,
  cats.id,
  p.slug,
  p.name_zh,
  p.name_en,
  p.summary_zh,
  p.description_zh,
  p.address,
  p.open_hours,
  p.source_url,
  p.verified_at,
  p.discount_label,
  p.discount_label,
  p.eligibility_zh,
  p.how_to_use_zh,
  p.period_note_zh,
  p.brand_name_zh,
  p.deal_kind,
  p.search_text,
  p.cover_image_url,
  'Campus Deal 公開資訊整理',
  p.status,
  p.official_links,
  now()
from payload p
cross join uni
join cats on cats.slug = p.category_slug
on conflict (university_id, slug) do update set
  category_id = excluded.category_id,
  name_zh = excluded.name_zh,
  name_en = excluded.name_en,
  summary_zh = excluded.summary_zh,
  description_zh = excluded.description_zh,
  address = excluded.address,
  open_hours = excluded.open_hours,
  source_url = excluded.source_url,
  verified_at = excluded.verified_at,
  price_range = excluded.price_range,
  discount_label = excluded.discount_label,
  eligibility_zh = excluded.eligibility_zh,
  how_to_use_zh = excluded.how_to_use_zh,
  period_note_zh = excluded.period_note_zh,
  brand_name_zh = excluded.brand_name_zh,
  deal_kind = excluded.deal_kind,
  search_text = excluded.search_text,
  cover_image_url = excluded.cover_image_url,
  image_credit = excluded.image_credit,
  status = excluded.status,
  official_links = excluded.official_links,
  updated_at = now();
