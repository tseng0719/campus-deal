// Download the curated Wikimedia Commons photos into public/campus/schools and
// write a manifest (credits + licenses) used to build the DB migration.
// Usage: node scripts/download-campus-photos.mjs <photos.json> <photos2.json> <manifest.json>
import fs from "node:fs";
import path from "node:path";

const [, , f1, f2, manifestFile] = process.argv;
const p1 = JSON.parse(fs.readFileSync(f1, "utf8"));
const p2 = JSON.parse(fs.readFileSync(f2, "utf8"));
const UA = { "User-Agent": "CampusDealBot/1.0 (student project)" };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Hand-curated: school -> purpose -> title prefix (as found on Commons).
const CURATED = {
  ntu: { campus: "台大校園 - panoramio", library: "National Taiwan University Library 20220614", dorm: "台大男三舍" },
  nccu: { campus: "政治大學 校門 National Chengchi University - panoramio", library: "NCCU CKS Memorial Library maingate 20090610" },
  ntnu: { campus: "NTNU Main Campus main gate and Taiwan Taxi Corp" },
  ntust: { campus: "曾泰明 國立臺灣科技大學 大門", library: "曾泰明 國立臺灣科技大學 圖書館一景", sports: "NTUST basketball court" },
  ntut: { campus: "國立臺北科技大學校門", library: "國立臺北科技大學圖書館 20250706" },
  ntue: { campus: "National Taipei University of Education entrance 20120428", sports: "國立臺北教育大學體育館" },
  ntub: { campus: "NTUB Taipei Campus main gate 20190728" },
  tnua: { campus: "TNUA campus and zhongyi station 20240324" },
  ntua: { library: "台灣藝術大學 圖書館 - panoramio" },
  ntpu: { campus: "NTPU Sanxia Campus 20240613" },
  tmu: { campus: "臺北醫學大學校門口", sports: "臺北醫學大學室外綜合球場" },
  shu: { campus: "Front gate of Shih Hsin University", library: "Shih Hsin University Library" },
  scu: { campus: "SCU Waishuanghsi Campus main gate 20130928" },
  pccu: { campus: "CCU Main Campus 20130813" },
  tku: { campus: "Tamkang University Tamsui Campus Main Entrance Guardhouse", library: "Tamkang University Chueh-sheng Memorial Library 2019-01-23", sports: "Shao-mo Memorial Natatorium Complex 20250804" },
  fju: { campus: "Fu Jen Catholic University campus 01 20250413", library: "FJCU Kungpo Library 20250413", dorm: "FJU Yizhen Women's Dormitory 20250413" },
  mcu: { campus: "Ming Chuan University Taipei Campus main lane 20081101" },
  usc: { sports: "Shih Chien University Gymnasium 2019" },
  ttu: { campus: "Tatung University 20240531" },
  cust: { campus: "CUST Taipei Campus West Entrance 20120721" },
  chihlee: { campus: "Chihlee University of Technology entrance 20170624" },
  hwh: { campus: "Hwa Hsia University of Technology gate, as taken" },
};

const pool = new Map();
for (const [slug, groups] of Object.entries(p1)) {
  for (const list of Object.values(groups)) for (const c of list) pool.set(`${slug}|${c.title}`, c);
}
for (const [slug, d] of Object.entries(p2)) for (const c of d.files ?? []) pool.set(`${slug}|${c.title}`, c);

async function fetchInfo(title) {
  const url =
    "https://commons.wikimedia.org/w/api.php?" +
    new URLSearchParams({ action: "query", format: "json", titles: title, prop: "imageinfo", iiprop: "url|size|mime|extmetadata", iiurlwidth: "1000" });
  let d = {};
  for (let i = 0; i < 6; i++) {
    const res = await fetch(url, { headers: UA });
    const text = await res.text();
    try {
      d = JSON.parse(text);
      break;
    } catch {
      await sleep(20000 * (i + 1));
    }
  }
  const p = Object.values(d.query?.pages ?? {})[0];
  const ii = p?.imageinfo?.[0];
  if (!ii) return null;
  const md = ii.extmetadata ?? {};
  const strip = (s) => String(s ?? "").replace(/<[^>]+>/g, "").trim();
  return { title: p.title, thumb: ii.thumburl, page: ii.descriptionurl, artist: strip(md.Artist?.value).slice(0, 120), license: strip(md.LicenseShortName?.value) };
}

const manifest = {};
for (const [slug, purposes] of Object.entries(CURATED)) {
  manifest[slug] = {};
  for (const [purpose, prefix] of Object.entries(purposes)) {
    let c = [...pool.entries()].find(([k, v]) => k.startsWith(`${slug}|File:${prefix}`))?.[1];
    if (!c) c = await fetchInfo(`File:${prefix}.jpg`);
    if (!c) {
      console.log("MISSING", slug, purpose, prefix);
      continue;
    }
    const dir = path.join("public", "campus", "schools", slug);
    fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, `${purpose}.jpg`);
    let ok = fs.existsSync(file) && fs.statSync(file).size > 20000;
    for (let i = 0; i < 6 && !ok; i++) {
      const res = await fetch(c.thumb, { headers: UA });
      if (res.ok) {
        fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
        ok = true;
        await sleep(1500);
      } else await sleep(8000 * (i + 1));
    }
    if (!ok) {
      console.log("DOWNLOAD FAILED", slug, purpose, c.title);
      continue;
    }
    manifest[slug][purpose] = {
      src: `/campus/schools/${slug}/${purpose}.jpg`,
      title: c.title.replace("File:", ""),
      artist: c.artist,
      license: c.license,
      page: c.page,
    };
    console.log("ok", slug, purpose, c.title.replace("File:", "").slice(0, 60), "|", c.license);
    fs.writeFileSync(manifestFile, JSON.stringify(manifest, null, 1));
  }
}
fs.writeFileSync(manifestFile, JSON.stringify(manifest, null, 1));
