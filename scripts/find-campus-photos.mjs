// Find real, openly-licensed photos of each school on Wikimedia Commons.
// Usage: node scripts/find-campus-photos.mjs <out.json>
import fs from "node:fs";

const UA = { "User-Agent": "CampusDealBot/1.0 (student project; contact: campus-deal)" };

// zh/en identifiers: a photo must mention the school (title, description or categories).
const SCHOOLS = {
  ntu: { zh: ["國立臺灣大學", "臺灣大學", "台灣大學", "臺大", "台大"], en: ["National Taiwan University"], excludeEn: ["Science and Technology", "Normal", "Arts", "Education", "Hospital"] },
  nccu: { zh: ["政治大學", "政大"], en: ["National Chengchi University"] },
  ntnu: { zh: ["臺灣師範大學", "台灣師範大學", "師大"], en: ["National Taiwan Normal University"] },
  ntust: { zh: ["臺灣科技大學", "台灣科技大學", "台科大"], en: ["National Taiwan University of Science and Technology", "NTUST", "Taiwan Tech"] },
  ntut: { zh: ["臺北科技大學", "台北科技大學", "北科大"], en: ["National Taipei University of Technology", "Taipei Tech", "NTUT"] },
  ntue: { zh: ["臺北教育大學", "台北教育大學", "北教大"], en: ["National Taipei University of Education"] },
  ntub: { zh: ["臺北商業大學", "台北商業大學", "北商"], en: ["National Taipei University of Business"] },
  tnua: { zh: ["臺北藝術大學", "台北藝術大學", "北藝大"], en: ["Taipei National University of the Arts", "Taipei University of the Arts"] },
  ntua: { zh: ["臺灣藝術大學", "台灣藝術大學", "臺藝大", "台藝大"], en: ["National Taiwan University of Arts", "NTUA"] },
  ntpu: { zh: ["臺北大學", "台北大學"], en: ["National Taipei University"], excludeEn: ["Technology", "Education", "Business", "Nursing"] },
  tmu: { zh: ["臺北醫學大學", "台北醫學大學", "北醫"], en: ["Taipei Medical University"] },
  shu: { zh: ["世新大學", "世新"], en: ["Shih Hsin University"] },
  scu: { zh: ["東吳大學"], en: ["Soochow University"] },
  pccu: { zh: ["中國文化大學", "文化大學"], en: ["Chinese Culture University"] },
  tku: { zh: ["淡江大學", "淡江"], en: ["Tamkang University"] },
  fju: { zh: ["輔仁大學", "輔大"], en: ["Fu Jen Catholic University", "Fu Jen"] },
  mcu: { zh: ["銘傳大學"], en: ["Ming Chuan University"] },
  usc: { zh: ["實踐大學"], en: ["Shih Chien University"] },
  ttu: { zh: ["大同大學"], en: ["Tatung University"] },
  takming: { zh: ["德明財經科技大學", "德明科技大學"], en: ["Takming University of Science and Technology"] },
  cute: { zh: ["中國科技大學"], en: ["China University of Technology"] },
  cust: { zh: ["中華科技大學"], en: ["China University of Science and Technology"] },
  chihlee: { zh: ["致理科技大學", "致理"], en: ["Chihlee University of Technology", "Chihlee Institute of Technology"] },
  hdut: { zh: ["宏國德霖科技大學", "德霖技術學院"], en: ["Hungkuo Delin University of Technology", "Deh Lin"] },
  hfu: { zh: ["華梵大學"], en: ["Huafan University"] },
  hwh: { zh: ["華夏科技大學", "華夏技術學院"], en: ["Hwa Hsia University of Technology"] },
  just: { zh: ["景文科技大學", "景文"], en: ["Jinwen University of Science and Technology"] },
  mmc: { zh: ["馬偕醫學院", "馬偕醫學大學"], en: ["MacKay Medical College", "Mackay Medical University"] },
  sju: { zh: ["聖約翰科技大學", "聖約翰"], en: ["St. John's University", "Saint John's University", "St. John's University of Science and Technology"] },
};

const PURPOSES = {
  campus: { zh: ["校園", "大門", "校門"], en: ["campus", "gate", "university"], kw: /campus|gate|校園|校門|大門|entrance|building|university/i },
  library: { zh: ["圖書館"], en: ["library"], kw: /library|圖書館/i },
  sports: { zh: ["體育館", "運動場", "操場"], en: ["gymnasium", "stadium", "sports", "gym"], kw: /gym|stadium|sport|field|體育|運動|操場|球場/i },
  dorm: { zh: ["宿舍"], en: ["dormitory", "dorm"], kw: /dorm|宿舍|residence/i },
};

const BAD = /logo|\.svg|map of|diagram|poster|emblem|seal|flag|banner|plan\b|floor|screenshot|\.png|\.gif|\.pdf|\.tif/i;

async function api(params) {
  const url = "https://commons.wikimedia.org/w/api.php?" + new URLSearchParams({ format: "json", origin: "*", ...params });
  for (let i = 0; i < 3; i++) {
    const res = await fetch(url, { headers: UA });
    if (res.ok) return res.json();
    await new Promise((r) => setTimeout(r, 1500 * (i + 1)));
  }
  return {};
}

async function search(q) {
  const data = await api({
    action: "query",
    generator: "search",
    gsrnamespace: "6",
    gsrlimit: "20",
    gsrsearch: q,
    prop: "imageinfo",
    iiprop: "url|size|mime|extmetadata",
    iiurlwidth: "1000",
  });
  return Object.values(data.query?.pages ?? {}).map((p) => {
    const ii = p.imageinfo?.[0];
    const md = ii?.extmetadata ?? {};
    const strip = (s) => String(s ?? "").replace(/<[^>]+>/g, "").trim();
    return {
      title: p.title,
      width: ii?.width ?? 0,
      height: ii?.height ?? 0,
      mime: ii?.mime,
      thumb: ii?.thumburl,
      page: ii?.descriptionurl,
      desc: strip(md.ImageDescription?.value),
      cats: strip(md.Categories?.value),
      artist: strip(md.Artist?.value),
      license: strip(md.LicenseShortName?.value),
      licenseUrl: strip(md.LicenseUrl?.value),
    };
  });
}

function schoolMatch(c, s) {
  const text = `${c.title} ${c.desc} ${c.cats}`;
  const zh = s.zh.some((k) => text.includes(k));
  const en = s.en.some((k) => text.toLowerCase().includes(k.toLowerCase()));
  if (!zh && !en) return false;
  if (!zh && s.excludeEn?.some((k) => text.includes(k))) return false;
  return true;
}

const out = {};
for (const [slug, s] of Object.entries(SCHOOLS)) {
  out[slug] = {};
  for (const [pk, p] of Object.entries(PURPOSES)) {
    const queries = [
      ...s.zh.slice(0, 2).flatMap((z) => p.zh.slice(0, 2).map((w) => `${z} ${w}`)),
      ...s.en.slice(0, 2).flatMap((e) => p.en.slice(0, 2).map((w) => `${e} ${w}`)),
    ];
    const seen = new Map();
    for (const q of queries) {
      for (const c of await search(q)) {
        if (!seen.has(c.title)) seen.set(c.title, c);
      }
      await new Promise((r) => setTimeout(r, 250));
    }
    const good = [...seen.values()]
      .filter((c) => c.mime === "image/jpeg" && c.width >= 1000 && !BAD.test(c.title) && schoolMatch(c, s))
      .map((c) => {
        const text = `${c.title} ${c.desc} ${c.cats}`;
        let score = 0;
        if (p.kw.test(c.title)) score += 3;
        if (p.kw.test(text)) score += 1;
        if (pk !== "campus") {
          // other purposes must at least mention the purpose
          if (!p.kw.test(text)) score -= 10;
        }
        score += Math.min(c.width / 2000, 2);
        return { ...c, score };
      })
      .filter((c) => c.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);
    out[slug][pk] = good;
    console.log(slug, pk, good.map((g) => g.title.replace("File:", "")).slice(0, 3).join(" | "));
  }
}
fs.writeFileSync(process.argv[2], JSON.stringify(out, null, 1));
