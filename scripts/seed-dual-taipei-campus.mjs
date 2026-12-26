/**
 * Generates SQL seed migrations for dual-Taipei campus public_info items.
 * Run: node scripts/seed-dual-taipei-campus.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const outDir = path.join(root, "supabase", "migrations");
const VERIFIED = "2026-03-18";

/** @typedef {{ slug: string, nameZh: string, nameEn: string, city: string, site: string, library: string, it: string, sports: string, health: string, counseling: string, sao: string, dorm?: string, food?: string, transport?: string, wifi?: string, office?: string }} School */

/** @type {School[]} */
const schools = [
  // 台北市
  {
    slug: "ntu",
    nameZh: "國立臺灣大學",
    nameEn: "National Taiwan University",
    city: "台北市大安區羅斯福路四段一號",
    site: "https://www.ntu.edu.tw/",
    library: "https://www.lib.ntu.edu.tw/",
    it: "https://www.cc.ntu.edu.tw/",
    sports: "https://rent.pe.ntu.edu.tw/",
    health: "https://www.ntu.edu.tw/",
    counseling: "https://www.ntu.edu.tw/",
    sao: "https://www.osa.ntu.edu.tw/",
    wifi: "https://ccnet.ntu.edu.tw/wireless/wireless.html",
    office: "https://www.cc.ntu.edu.tw/",
    dorm: "https://housing.ntu.edu.tw/",
    food: "https://www.ntu.edu.tw/",
    transport: "https://www.ntu.edu.tw/",
  },
  {
    slug: "nccu",
    nameZh: "國立政治大學",
    nameEn: "National Chengchi University",
    city: "台北市文山區指南路二段64號",
    site: "https://www.nccu.edu.tw/",
    library: "https://www.lib.nccu.edu.tw/",
    it: "https://www.computer.nccu.edu.tw/",
    sports: "https://physical.nccu.edu.tw/",
    health: "https://hc.nccu.edu.tw/",
    counseling: "https://cdc.nccu.edu.tw/",
    sao: "https://osa.nccu.edu.tw/",
    wifi: "https://www.computer.nccu.edu.tw/",
    office: "https://www.computer.nccu.edu.tw/",
    dorm: "https://dorm.nccu.edu.tw/",
    transport: "https://www.nccu.edu.tw/",
  },
  {
    slug: "ntnu",
    nameZh: "國立臺灣師範大學",
    nameEn: "National Taiwan Normal University",
    city: "台北市大安區和平東路一段162號",
    site: "https://www.ntnu.edu.tw/",
    library: "https://www.lib.ntnu.edu.tw/",
    it: "https://www.cc.ntnu.edu.tw/",
    sports: "https://www.pe.ntnu.edu.tw/",
    health: "https://www.hc.ntnu.edu.tw/",
    counseling: "https://www.spc.ntnu.edu.tw/",
    sao: "https://www.sa.ntnu.edu.tw/",
    wifi: "https://www.cc.ntnu.edu.tw/",
    office: "https://www.cc.ntnu.edu.tw/",
    dorm: "https://www.sa.ntnu.edu.tw/",
  },
  {
    slug: "ntust",
    nameZh: "國立臺灣科技大學",
    nameEn: "National Taiwan University of Science and Technology",
    city: "台北市大安區基隆路四段43號",
    site: "https://www.ntust.edu.tw/",
    library: "https://library.ntust.edu.tw/",
    it: "https://cc.ntust.edu.tw/",
    sports: "https://www.pe.ntust.edu.tw/",
    health: "https://www.ntust.edu.tw/",
    counseling: "https://student.ntust.edu.tw/",
    sao: "https://student.ntust.edu.tw/",
    wifi: "https://cc.ntust.edu.tw/",
    office: "https://cc.ntust.edu.tw/",
  },
  {
    slug: "ntut",
    nameZh: "國立臺北科技大學",
    nameEn: "National Taipei University of Technology",
    city: "台北市大安區忠孝東路三段1號",
    site: "https://www.ntut.edu.tw/",
    library: "https://lib.ntut.edu.tw/",
    it: "https://cc.ntut.edu.tw/",
    sports: "https://www.pe.ntut.edu.tw/",
    health: "https://www.ntut.edu.tw/",
    counseling: "https://osa.ntut.edu.tw/",
    sao: "https://osa.ntut.edu.tw/",
    wifi: "https://cc.ntut.edu.tw/",
    office: "https://cc.ntut.edu.tw/",
  },
  {
    slug: "ntue",
    nameZh: "國立臺北教育大學",
    nameEn: "National Taipei University of Education",
    city: "台北市大安區和平東路二段134號",
    site: "https://www.ntue.edu.tw/",
    library: "https://lib.ntue.edu.tw/",
    it: "https://cc.ntue.edu.tw/",
    sports: "https://www.ntue.edu.tw/",
    health: "https://www.ntue.edu.tw/",
    counseling: "https://www.ntue.edu.tw/",
    sao: "https://www.ntue.edu.tw/",
    wifi: "https://cc.ntue.edu.tw/",
    office: "https://cc.ntue.edu.tw/",
  },
  {
    slug: "ntub",
    nameZh: "國立臺北商業大學",
    nameEn: "National Taipei University of Business",
    city: "台北市中正區濟南路一段321號",
    site: "https://www.ntub.edu.tw/",
    library: "https://library.ntub.edu.tw/",
    it: "https://www.ntub.edu.tw/",
    sports: "https://www.ntub.edu.tw/",
    health: "https://www.ntub.edu.tw/",
    counseling: "https://www.ntub.edu.tw/",
    sao: "https://www.ntub.edu.tw/",
    wifi: "https://www.ntub.edu.tw/",
    office: "https://www.ntub.edu.tw/",
  },
  {
    slug: "tnua",
    nameZh: "國立臺北藝術大學",
    nameEn: "Taipei National University of the Arts",
    city: "台北市北投區學園路1號",
    site: "https://www.tnua.edu.tw/",
    library: "https://lib.tnua.edu.tw/",
    it: "https://www.tnua.edu.tw/",
    sports: "https://www.tnua.edu.tw/",
    health: "https://www.tnua.edu.tw/",
    counseling: "https://www.tnua.edu.tw/",
    sao: "https://www.tnua.edu.tw/",
    wifi: "https://www.tnua.edu.tw/",
    office: "https://www.tnua.edu.tw/",
  },
  {
    slug: "tmu",
    nameZh: "台北醫學大學",
    nameEn: "Taipei Medical University",
    city: "台北市信義區吳興街250號",
    site: "https://www.tmu.edu.tw/",
    library: "https://library.tmu.edu.tw/",
    it: "https://itc.tmu.edu.tw/",
    sports: "https://www.tmu.edu.tw/",
    health: "https://www.tmu.edu.tw/",
    counseling: "https://osa.tmu.edu.tw/",
    sao: "https://osa.tmu.edu.tw/",
    wifi: "https://itc.tmu.edu.tw/",
    office: "https://itc.tmu.edu.tw/",
  },
  {
    slug: "scu",
    nameZh: "東吳大學",
    nameEn: "Soochow University",
    city: "台北市士林區臨溪路70號",
    site: "https://www.scu.edu.tw/",
    library: "https://www.library.scu.edu.tw/",
    it: "https://www.scu.edu.tw/",
    sports: "https://www.scu.edu.tw/",
    health: "https://www.scu.edu.tw/",
    counseling: "https://www.scu.edu.tw/",
    sao: "https://www.scu.edu.tw/",
    wifi: "https://www.scu.edu.tw/",
    office: "https://www.scu.edu.tw/",
  },
  {
    slug: "mcu",
    nameZh: "銘傳大學",
    nameEn: "Ming Chuan University",
    city: "台北市士林區中山北路五段250號",
    site: "https://www.mcu.edu.tw/",
    library: "https://lib.mcu.edu.tw/",
    it: "https://cis.mcu.edu.tw/",
    sports: "https://www.mcu.edu.tw/",
    health: "https://www.mcu.edu.tw/",
    counseling: "https://www.mcu.edu.tw/",
    sao: "https://www.mcu.edu.tw/",
    wifi: "https://cis.mcu.edu.tw/",
    office: "https://cis.mcu.edu.tw/",
  },
  {
    slug: "pccu",
    nameZh: "文化大學",
    nameEn: "Chinese Culture University",
    city: "台北市士林區華岡路55號",
    site: "https://www.pccu.edu.tw/",
    library: "https://www.lib.pccu.edu.tw/",
    it: "https://www.pccu.edu.tw/",
    sports: "https://www.pccu.edu.tw/",
    health: "https://www.pccu.edu.tw/",
    counseling: "https://www.pccu.edu.tw/",
    sao: "https://www.pccu.edu.tw/",
    wifi: "https://www.pccu.edu.tw/",
    office: "https://www.pccu.edu.tw/",
  },
  {
    slug: "usc",
    nameZh: "實踐大學",
    nameEn: "Shih Chien University",
    city: "台北市中山區大直街70號",
    site: "https://www.usc.edu.tw/",
    library: "https://lib.usc.edu.tw/",
    it: "https://www.usc.edu.tw/",
    sports: "https://www.usc.edu.tw/",
    health: "https://www.usc.edu.tw/",
    counseling: "https://www.usc.edu.tw/",
    sao: "https://www.usc.edu.tw/",
    wifi: "https://www.usc.edu.tw/",
    office: "https://www.usc.edu.tw/",
  },
  {
    slug: "shu",
    nameZh: "世新大學",
    nameEn: "Shih Hsin University",
    city: "台北市文山區木柵路一段17巷1號",
    site: "https://www.shu.edu.tw/",
    library: "https://lib.shu.edu.tw/",
    it: "https://www.shu.edu.tw/",
    sports: "https://www.shu.edu.tw/",
    health: "https://www.shu.edu.tw/",
    counseling: "https://www.shu.edu.tw/",
    sao: "https://www.shu.edu.tw/",
    wifi: "https://www.shu.edu.tw/",
    office: "https://www.shu.edu.tw/",
  },
  {
    slug: "ttu",
    nameZh: "大同大學",
    nameEn: "Tatung University",
    city: "台北市中山區中山北路三段40號",
    site: "https://www.ttu.edu.tw/",
    library: "https://lib.ttu.edu.tw/",
    it: "https://www.ttu.edu.tw/",
    sports: "https://www.ttu.edu.tw/",
    health: "https://www.ttu.edu.tw/",
    counseling: "https://www.ttu.edu.tw/",
    sao: "https://www.ttu.edu.tw/",
    wifi: "https://www.ttu.edu.tw/",
    office: "https://www.ttu.edu.tw/",
  },
  {
    slug: "cute",
    nameZh: "中國科技大學",
    nameEn: "China University of Technology",
    city: "台北市文山區興隆路三段56號",
    site: "https://www.cute.edu.tw/",
    library: "https://www.cute.edu.tw/",
    it: "https://www.cute.edu.tw/",
    sports: "https://www.cute.edu.tw/",
    health: "https://www.cute.edu.tw/",
    counseling: "https://www.cute.edu.tw/",
    sao: "https://www.cute.edu.tw/",
    wifi: "https://www.cute.edu.tw/",
    office: "https://www.cute.edu.tw/",
  },
  {
    slug: "cust",
    nameZh: "中華科技大學",
    nameEn: "China University of Science and Technology",
    city: "台北市南港區研究院路三段245號",
    site: "https://www.cust.edu.tw/",
    library: "https://www.cust.edu.tw/",
    it: "https://www.cust.edu.tw/",
    sports: "https://www.cust.edu.tw/",
    health: "https://www.cust.edu.tw/",
    counseling: "https://www.cust.edu.tw/",
    sao: "https://www.cust.edu.tw/",
    wifi: "https://www.cust.edu.tw/",
    office: "https://www.cust.edu.tw/",
  },
  {
    slug: "takming",
    nameZh: "德明財經科技大學",
    nameEn: "Takming University of Science and Technology",
    city: "台北市內湖區環山路一段56號",
    site: "https://www.takming.edu.tw/",
    library: "https://www.takming.edu.tw/",
    it: "https://www.takming.edu.tw/",
    sports: "https://www.takming.edu.tw/",
    health: "https://www.takming.edu.tw/",
    counseling: "https://www.takming.edu.tw/",
    sao: "https://www.takming.edu.tw/",
    wifi: "https://www.takming.edu.tw/",
    office: "https://www.takming.edu.tw/",
  },
  // 新北市
  {
    slug: "ntpu",
    nameZh: "國立臺北大學",
    nameEn: "National Taipei University",
    city: "新北市三峽區大學路151號",
    site: "https://www.ntpu.edu.tw/",
    library: "https://library.ntpu.edu.tw/",
    it: "https://cc.ntpu.edu.tw/",
    sports: "https://www.ntpu.edu.tw/",
    health: "https://www.ntpu.edu.tw/",
    counseling: "https://www.ntpu.edu.tw/",
    sao: "https://www.ntpu.edu.tw/",
    wifi: "https://cc.ntpu.edu.tw/",
    office: "https://cc.ntpu.edu.tw/",
    dorm: "https://www.ntpu.edu.tw/",
    transport: "https://www.ntpu.edu.tw/",
  },
  {
    slug: "tku",
    nameZh: "淡江大學",
    nameEn: "Tamkang University",
    city: "新北市淡水區英專路151號",
    site: "https://www.tku.edu.tw/",
    library: "https://www.lib.tku.edu.tw/",
    it: "https://www.im.tku.edu.tw/",
    sports: "https://www.tku.edu.tw/",
    health: "https://www.tku.edu.tw/",
    counseling: "https://www.tku.edu.tw/",
    sao: "https://www.tku.edu.tw/",
    wifi: "https://www.im.tku.edu.tw/",
    office: "https://www.im.tku.edu.tw/",
    dorm: "https://www.tku.edu.tw/",
    transport: "https://www.tku.edu.tw/",
  },
  {
    slug: "ntua",
    nameZh: "國立臺灣藝術大學",
    nameEn: "National Taiwan University of Arts",
    city: "新北市板橋區大觀路一段59號",
    site: "https://www.ntua.edu.tw/",
    library: "https://lib.ntua.edu.tw/",
    it: "https://www.ntua.edu.tw/",
    sports: "https://www.ntua.edu.tw/",
    health: "https://www.ntua.edu.tw/",
    counseling: "https://www.ntua.edu.tw/",
    sao: "https://www.ntua.edu.tw/",
    wifi: "https://www.ntua.edu.tw/",
    office: "https://www.ntua.edu.tw/",
  },
  {
    slug: "hdut",
    nameZh: "宏國德霖科技大學",
    nameEn: "Hungkuo Delin University of Technology",
    city: "新北市土城區青雲路380巷1號",
    site: "https://www.hdut.edu.tw/",
    library: "https://www.hdut.edu.tw/",
    it: "https://www.hdut.edu.tw/",
    sports: "https://www.hdut.edu.tw/",
    health: "https://www.hdut.edu.tw/",
    counseling: "https://www.hdut.edu.tw/",
    sao: "https://www.hdut.edu.tw/",
    wifi: "https://www.hdut.edu.tw/",
    office: "https://www.hdut.edu.tw/",
  },
  {
    slug: "just",
    nameZh: "景文科技大學",
    nameEn: "Jinwen University of Science and Technology",
    city: "新北市新店區安忠路99號",
    site: "https://www.just.edu.tw/",
    library: "https://www.just.edu.tw/",
    it: "https://www.just.edu.tw/",
    sports: "https://www.just.edu.tw/",
    health: "https://www.just.edu.tw/",
    counseling: "https://www.just.edu.tw/",
    sao: "https://www.just.edu.tw/",
    wifi: "https://www.just.edu.tw/",
    office: "https://www.just.edu.tw/",
  },
  {
    slug: "sju",
    nameZh: "聖約翰科技大學",
    nameEn: "St. John's University",
    city: "新北市淡水區淡金路四段499號",
    site: "https://www.sju.edu.tw/",
    library: "https://www.sju.edu.tw/",
    it: "https://www.sju.edu.tw/",
    sports: "https://www.sju.edu.tw/",
    health: "https://www.sju.edu.tw/",
    counseling: "https://www.sju.edu.tw/",
    sao: "https://www.sju.edu.tw/",
    wifi: "https://www.sju.edu.tw/",
    office: "https://www.sju.edu.tw/",
  },
  {
    slug: "chihlee",
    nameZh: "致理科技大學",
    nameEn: "Chihlee University of Technology",
    city: "新北市板橋區文化路一段313號",
    site: "https://www.chihlee.edu.tw/",
    library: "https://www.chihlee.edu.tw/",
    it: "https://www.chihlee.edu.tw/",
    sports: "https://www.chihlee.edu.tw/",
    health: "https://www.chihlee.edu.tw/",
    counseling: "https://www.chihlee.edu.tw/",
    sao: "https://www.chihlee.edu.tw/",
    wifi: "https://www.chihlee.edu.tw/",
    office: "https://www.chihlee.edu.tw/",
  },
  {
    slug: "hwh",
    nameZh: "華夏科技大學",
    nameEn: "Hwa Hsia University of Technology",
    city: "新北市中和區工專路111號",
    site: "https://www.hwh.edu.tw/",
    library: "https://www.hwh.edu.tw/",
    it: "https://www.hwh.edu.tw/",
    sports: "https://www.hwh.edu.tw/",
    health: "https://www.hwh.edu.tw/",
    counseling: "https://www.hwh.edu.tw/",
    sao: "https://www.hwh.edu.tw/",
    wifi: "https://www.hwh.edu.tw/",
    office: "https://www.hwh.edu.tw/",
  },
  {
    slug: "hfu",
    nameZh: "華梵大學",
    nameEn: "Huafan University",
    city: "新北市石碇區華梵路1號",
    site: "https://www.hfu.edu.tw/",
    library: "https://www.hfu.edu.tw/",
    it: "https://www.hfu.edu.tw/",
    sports: "https://www.hfu.edu.tw/",
    health: "https://www.hfu.edu.tw/",
    counseling: "https://www.hfu.edu.tw/",
    sao: "https://www.hfu.edu.tw/",
    wifi: "https://www.hfu.edu.tw/",
    office: "https://www.hfu.edu.tw/",
    transport: "https://www.hfu.edu.tw/",
  },
  {
    slug: "mmc",
    nameZh: "馬偕醫學院",
    nameEn: "MacKay Medical College",
    city: "新北市三芝區中正路三段46號",
    site: "https://www.mmc.edu.tw/",
    library: "https://www.mmc.edu.tw/",
    it: "https://www.mmc.edu.tw/",
    sports: "https://www.mmc.edu.tw/",
    health: "https://www.mmc.edu.tw/",
    counseling: "https://www.mmc.edu.tw/",
    sao: "https://www.mmc.edu.tw/",
    wifi: "https://www.mmc.edu.tw/",
    office: "https://www.mmc.edu.tw/",
  },
];

function esc(s) {
  return String(s).replace(/'/g, "''");
}

function dollar(s) {
  // Use dollar-quoting for long descriptions
  return `$d$${s}$d$`;
}

function linksJson(label, url) {
  return `'[{"label":"${esc(label)}","url":"${esc(url)}"}]'::jsonb`;
}

function coverFor(category) {
  const map = {
    learning: "/illustrations/learning.jpg",
    tech: "/illustrations/tech.jpg",
    leisure: "/illustrations/leisure.jpg",
    health: "/illustrations/life.jpg",
    life: "/illustrations/life.jpg",
    travel: "/illustrations/travel.jpg",
    food: "/illustrations/food.jpg",
  };
  return map[category] || "/illustrations/life.jpg";
}

/** @param {School} school */
function itemsFor(school) {
  const s = school;
  const short = s.nameZh.replace(/^國立/, "").replace(/大學$/, "").replace(/科技大學$/, "").replace(/學院$/, "");
  /** @type {Array<Record<string, string>>} */
  const items = [
    {
      key: "library",
      category: "learning",
      name_zh: `${s.nameZh}圖書館`,
      name_en: `${s.nameEn} Library`,
      summary_zh: `在校生可使用館藏借閱、電子資源與自習空間；實際開館與權限以圖書館公告為準。`,
      description_zh: `${s.nameZh}圖書館提供圖書借閱、電子資料庫、研討室／自習空間等學習資源。請以學生證或校內帳號依圖書館規定使用；電子資源授權範圍、遠端連線與開館時間可能調整，請以官網最新公告為準。此為校方公開資源整理，非平台核銷券。`,
      url: s.library,
      discount: "在校生可用",
      eligibility: `${s.nameZh}在校教職員工生（依各項服務規定）`,
      how: `至圖書館官網查詢開館時間與帳號說明；電子資源通常需校內網或校方授權登入。`,
      hours: "依圖書館開館公告",
      address: s.city,
      brand: `${short}圖書館`,
      search: `圖書館 電子資源 自習 ${s.nameZh}`,
    },
    {
      key: "office365",
      category: "learning",
      name_zh: "Office／Microsoft 教育授權",
      name_en: "Microsoft Education Licensing",
      summary_zh: `多數大專院校為在校生提供 Microsoft／Office 教育授權；開通方式以各校資訊單位說明為準。`,
      description_zh: `${s.nameZh}資訊單位通常提供 Microsoft 365／Office 教育版或校園授權軟體。帳號格式、啟用步驟與離校後保留天數依校方與微軟政策調整。請至資訊中心／計算機中心公告完成開通，勿輕信非官方安裝來源。此為公開校園資源資訊整理。`,
      url: s.office || s.it,
      discount: "教育授權",
      eligibility: `${s.nameZh}在校生／教職員（依授權）`,
      how: `依資訊單位公告以校內帳號啟用；登入 office.com 或校方指定入口。`,
      hours: "全年（在學期間）",
      address: "線上服務",
      brand: `${short}資訊單位`,
      search: `Office 365 Microsoft 教育版 ${s.nameZh}`,
    },
    {
      key: "it-center",
      category: "tech",
      name_zh: "資訊中心／校園帳號服務",
      name_en: "IT Center & Campus Accounts",
      summary_zh: `校內 Email、單一登入、軟體授權與資訊服務窗口。`,
      description_zh: `${s.nameZh}資訊中心（或計算機中心）提供校園帳號、Email、軟體下載與資訊諮詢。服務項目與聯絡方式以官網為準；帳號遭盜用請立即向資訊單位通報。此為校方公開服務入口整理。`,
      url: s.it,
      discount: "校內服務",
      eligibility: `${s.nameZh}在校教職員工生`,
      how: `至資訊中心網站查詢帳號啟用、密碼重設與服務時間。`,
      hours: "依資訊單位服務時間",
      address: s.city,
      brand: `${short}資訊中心`,
      search: `資訊中心 帳號 Email 軟體 ${s.nameZh}`,
    },
    {
      key: "wifi",
      category: "tech",
      name_zh: "校園無線網路",
      name_en: "Campus Wi‑Fi",
      summary_zh: `在校生可於校園範圍使用校方無線網路（含 eduroam 等，視學校支援）。`,
      description_zh: `${s.nameZh}提供校園無線網路供教職員工生使用，部分學校另支援 eduroam。連線名稱、認證方式與覆蓋範圍以資訊單位公告為準。請勿分享帳號或從事違反校規之使用。`,
      url: s.wifi || s.it,
      discount: "在校生可用",
      eligibility: `${s.nameZh}在校教職員工生`,
      how: `依資訊單位說明設定 Wi‑Fi／eduroam，使用校內帳號認證。`,
      hours: "全年",
      address: "校園範圍",
      brand: `${short}校園網路`,
      search: `WiFi 無線網路 eduroam ${s.nameZh}`,
    },
    {
      key: "sports",
      category: "leisure",
      name_zh: "體育場館／運動設施",
      name_en: "Sports Facilities",
      summary_zh: `體育館、球場、泳池等設施開放與租借規定以體育室公告為準。`,
      description_zh: `${s.nameZh}體育室／體育組管理校內運動場館。在校生常享有優惠使用時段或較低費用；租借、開放時間、休館日與收費請以官方系統或公告為準。此為公開場館資訊整理，非商業折扣券。`,
      url: s.sports,
      discount: "學生優惠時段／租借",
      eligibility: `${s.nameZh}在校生（部分設施開放教職員／校外）`,
      how: `至體育室網站或場地租借系統查詢開放時間並依規定申請／入場。`,
      hours: "依體育室公告",
      address: s.city,
      brand: `${short}體育室`,
      search: `體育館 運動 場地租借 ${s.nameZh}`,
    },
    {
      key: "health",
      category: "health",
      name_zh: "衛生保健／健康中心",
      name_en: "Health Center",
      summary_zh: `校內健康中心提供門診、健康檢查與緊急傷病協助等服務。`,
      description_zh: `${s.nameZh}衛生保健組／健康中心為在校生提供基本醫療諮詢、健康檢查與緊急處理協助。掛號費用、服務科別與開放時間以單位公告為準；重大傷病請立即撥打急救電話或至醫院就醫。`,
      url: s.health,
      discount: "校內保健服務",
      eligibility: `${s.nameZh}在校教職員工生`,
      how: `至健康中心網站查詢門診時間；依規定掛號或預約。`,
      hours: "依健康中心公告",
      address: s.city,
      brand: `${short}健康中心`,
      search: `健康中心 保健 門診 ${s.nameZh}`,
    },
    {
      key: "counseling",
      category: "health",
      name_zh: "學生諮商／心理輔導",
      name_en: "Student Counseling",
      summary_zh: `提供個別諮商、團體活動與心理健康資源；預約方式以輔導中心公告為準。`,
      description_zh: `${s.nameZh}學生輔導中心／諮商中心提供心理諮商、生涯與學習輔導等資源。服務保密規範、預約流程與緊急協助專線請見官網。若有立即危險請撥打1925或119。此為校方公開福利資訊。`,
      url: s.counseling,
      discount: "在校生輔導資源",
      eligibility: `${s.nameZh}在校學生`,
      how: `至輔導中心網站預約諮商或參加活動；緊急情況依公告專線求助。`,
      hours: "依輔導中心服務時間",
      address: s.city,
      brand: `${short}輔導中心`,
      search: `諮商 輔導 心理健康 ${s.nameZh}`,
    },
    {
      key: "sao",
      category: "life",
      name_zh: "學務處／學生事務服務",
      name_en: "Office of Student Affairs",
      summary_zh: `學生證、獎懲、社團、生活輔導與各類學生服務窗口。`,
      description_zh: `${s.nameZh}學務處（或學生事務處）統籌學生證、生活輔導、社團活動、獎助與相關行政服務。各項申請表單與時程以學務處公告為準。此為公開行政入口整理。`,
      url: s.sao,
      discount: "學生行政服務",
      eligibility: `${s.nameZh}在校生`,
      how: `至學務處網站查詢業務單位與線上申請系統。`,
      hours: "依行政上班時間",
      address: s.city,
      brand: `${short}學務處`,
      search: `學務處 學生證 社團 ${s.nameZh}`,
    },
    {
      key: "student-id",
      category: "travel",
      name_zh: "學生證／校園身分證明",
      name_en: "Student ID Card",
      summary_zh: `學生證為校內服務與校外學生優惠的身分證明；遺失補發依學務規定辦理。`,
      description_zh: `${s.nameZh}學生證用於圖書館、門禁、場館與校外學生優惠核對。補發費用、工讀／悠遊卡加值等加值功能依各校規定與合作銀行／交通卡公告為準。請妥善保管，勿轉借。`,
      url: s.sao,
      discount: "學生身分證明",
      eligibility: `${s.nameZh}在學學生`,
      how: `新生依註冊流程領證；遺失至學務處／指定窗口申請補發。`,
      hours: "依學務處公告",
      address: s.city,
      brand: `${short}學生證`,
      search: `學生證 補發 悠遊卡 ${s.nameZh}`,
    },
  ];

  if (s.dorm) {
    items.push({
      key: "dorm",
      category: "life",
      name_zh: "學生宿舍／住宿服務",
      name_en: "Student Housing",
      summary_zh: `校內宿舍申請、住宿輔導與相關規定；名額與費用以宿舍單位公告為準。`,
      description_zh: `${s.nameZh}住宿服務單位公告宿舍申請時程、費用、寢室分配與生活公約。實際可申請對象與抽籤規則每年可能調整，請以當年度公告為準。`,
      url: s.dorm,
      discount: "校內住宿申請",
      eligibility: `${s.nameZh}在校生（依宿舍規定）`,
      how: `於公告期間至宿舍系統或學務系統提出申請。`,
      hours: "依宿舍單位公告",
      address: s.city,
      brand: `${short}宿舍`,
      search: `宿舍 住宿 ${s.nameZh}`,
    });
  }

  if (s.food) {
    items.push({
      key: "dining",
      category: "food",
      name_zh: "校園餐廳／飲食服務資訊",
      name_en: "Campus Dining Info",
      summary_zh: `校內餐廳、福利社或飲食相關公告入口；菜單與營業以現場／公告為準。`,
      description_zh: `${s.nameZh}校內餐廳、學生活動中心飲食攤商或膳食服務資訊，請以校方或總務／學務公告為準。Campus Deal 僅整理公開入口，不保證價格或營業時間。`,
      url: s.food,
      discount: "校內用餐資訊",
      eligibility: `不限（部分區域需學生證）`,
      how: `至校方公告或生活資訊頁查詢餐廳位置與營業時間。`,
      hours: "依各餐廳公告",
      address: s.city,
      brand: `${short}校園餐廳`,
      search: `餐廳 食堂 福利社 ${s.nameZh}`,
    });
  }

  if (s.transport) {
    items.push({
      key: "shuttle",
      category: "travel",
      name_zh: "校車／校園交通資訊",
      name_en: "Campus Shuttle & Transit",
      summary_zh: `校車班次、接駁或校園交通相關公告；時刻表以當學期為準。`,
      description_zh: `${s.nameZh}若提供校車、接駁或交通補助說明，請以總務處／學務處／相關單位最新時刻表為準。班次可能因學期、假日調整。`,
      url: s.transport,
      discount: "校車／交通資訊",
      eligibility: `${s.nameZh}在校生（依各路線規定）`,
      how: `至交通／校車公告頁查詢班次與乘車規定。`,
      hours: "依當學期時刻表",
      address: s.city,
      brand: `${short}校車`,
      search: `校車 接駁 交通 ${s.nameZh}`,
    });
  }

  // Ensure at least 10 items: add portal hub if needed
  if (items.length < 10) {
    items.push({
      key: "portal",
      category: "life",
      name_zh: "學校官方入口／學生專區",
      name_en: "Official Portal",
      summary_zh: `學校首頁與學生專區，彙整最新公告與各單位連結。`,
      description_zh: `${s.nameZh}官方網站為各項校園服務的總入口。優惠、場館與行政規定請以各業務單位最新公告為準；Campus Deal 僅整理公開資訊，實際內容可能更新。`,
      url: s.site,
      discount: "官方資訊入口",
      eligibility: `公開瀏覽；校內服務需學生身分`,
      how: `自學校首頁進入學生／行政專區查詢。`,
      hours: "全年",
      address: s.city,
      brand: s.nameZh,
      search: `官網 公告 學生專區 ${s.nameZh}`,
    });
  }

  if (items.length < 10) {
    items.push({
      key: "career",
      category: "learning",
      name_zh: "職涯／就業輔導資源",
      name_en: "Career Services",
      summary_zh: `就業輔導、實習與職涯講座等資源多由學務或職涯中心辦理。`,
      description_zh: `${s.nameZh}職涯發展相關單位常提供履歷諮詢、企業徵才、實習媒合與講座。活動時程與報名以當學期公告為準。`,
      url: s.sao,
      discount: "職涯輔導",
      eligibility: `${s.nameZh}在校生／應屆畢業生（依活動）`,
      how: `至學務／職涯中心網站查詢活動並報名。`,
      hours: "依單位公告",
      address: s.city,
      brand: `${short}職涯`,
      search: `職涯 就業 實習 ${s.nameZh}`,
    });
  }

  return items.slice(0, 12);
}

function sqlLiteralRow(school, item) {
  const slug = `${school.slug}-${item.key}`;
  return `(
        '${esc(slug)}',
        '${esc(item.category)}',
        '${esc(item.name_zh)}',
        '${esc(item.name_en)}',
        '${esc(item.summary_zh)}',
        ${dollar(item.description_zh)},
        '${esc(item.address)}',
        '${esc(item.hours)}',
        '${esc(item.url)}',
        '${VERIFIED}'::date,
        '${esc(item.discount)}',
        '${esc(item.eligibility)}',
        '${esc(item.how)}',
        '以各單位最新公告為準；內容可能隨學期調整',
        '${esc(item.brand)}',
        'public_info',
        '${esc(item.search)}',
        '${esc(coverFor(item.category))}',
        'published',
        ${linksJson("官方入口", item.url)}
      )`;
}

function seedBlock(school) {
  const rows = itemsFor(school).map((item) => sqlLiteralRow(school, item)).join(",\n");
  return `
-- ${school.nameZh} (${school.slug})
with
  uni as (
    select id from public.universities where slug = '${esc(school.slug)}' limit 1
  ),
  cats as (
    select slug, id from public.campus_explore_categories
  ),
  payload as (
    select * from (
      values
${rows}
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
where uni.id is not null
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
`;
}

function writeBatch(filename, header, batch) {
  const body = batch.map(seedBlock).join("\n");
  const slugs = batch.map((s) => `'${s.slug}'`).join(", ");
  const openFlag = `
-- Open explore for schools that now have published items
update public.universities u
set explore_open = true
where u.slug in (${slugs})
  and exists (
    select 1
    from public.campus_explore_items i
    where i.university_id = u.id
      and i.status = 'published'
  );
`;
  const sql = `-- ${header}
-- Generated by scripts/seed-dual-taipei-campus.mjs
-- public_info campus benefits for dual-Taipei schools (excludes fju existing seeds)

${body}
${openFlag}
`;
  const outPath = path.join(outDir, filename);
  fs.writeFileSync(outPath, sql, "utf8");
  console.log(`Wrote ${outPath} (${batch.length} schools)`);
}

const taipeiNational = schools.filter((s) =>
  ["ntu", "nccu", "ntnu", "ntust", "ntut", "ntue", "ntub", "tnua"].includes(s.slug),
);
const taipeiPrivate = schools.filter((s) =>
  ["tmu", "scu", "mcu", "pccu", "usc", "shu", "ttu", "cute", "cust", "takming"].includes(
    s.slug,
  ),
);
const newTaipei = schools.filter((s) =>
  ["ntpu", "tku", "ntua", "hdut", "just", "sju", "chihlee", "hwh", "hfu", "mmc"].includes(
    s.slug,
  ),
);

writeBatch(
  "20260330000000_seed_dual_taipei_taipei_national.sql",
  "Seed dual-Taipei campus deals — Taipei national universities",
  taipeiNational,
);
writeBatch(
  "20260330010000_seed_dual_taipei_taipei_private.sql",
  "Seed dual-Taipei campus deals — Taipei private universities",
  taipeiPrivate,
);
writeBatch(
  "20260330020000_seed_dual_taipei_new_taipei.sql",
  "Seed dual-Taipei campus deals — New Taipei universities",
  newTaipei,
);

console.log(`Total schools: ${schools.length}`);
console.log(
  `Approx items: ${schools.reduce((n, s) => n + itemsFor(s).length, 0)}`,
);
