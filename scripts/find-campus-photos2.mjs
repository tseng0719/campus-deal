// Category-based photo discovery on Wikimedia Commons.
// Usage: node scripts/find-campus-photos2.mjs <out.json>
import fs from "node:fs";

const UA = { "User-Agent": "CampusDealBot/1.0 (student project)" };
const SCHOOLS = {
  ntu: ["National Taiwan University"],
  nccu: ["National Chengchi University"],
  ntnu: ["National Taiwan Normal University"],
  ntust: ["National Taiwan University of Science and Technology"],
  ntut: ["National Taipei University of Technology"],
  ntue: ["National Taipei University of Education"],
  ntub: ["National Taipei University of Business"],
  tnua: ["Taipei National University of the Arts"],
  ntua: ["National Taiwan University of Arts"],
  ntpu: ["National Taipei University"],
  tmu: ["Taipei Medical University"],
  shu: ["Shih Hsin University"],
  scu: ["Soochow University (Taiwan)", "Soochow University, Taipei"],
  pccu: ["Chinese Culture University"],
  tku: ["Tamkang University"],
  fju: ["Fu Jen Catholic University"],
  mcu: ["Ming Chuan University"],
  usc: ["Shih Chien University"],
  ttu: ["Tatung University"],
  takming: ["Takming University of Science and Technology"],
  cute: ["China University of Technology"],
  cust: ["China University of Science and Technology"],
  chihlee: ["Chihlee University of Technology"],
  hdut: ["Hungkuo Delin University of Technology"],
  hfu: ["Huafan University"],
  hwh: ["Hwa Hsia University of Technology"],
  just: ["Jinwen University of Science and Technology"],
  mmc: ["MacKay Medical College", "Mackay Medical University"],
  sju: ["St. John's University (Taiwan)", "Saint John's University (Taiwan)"],
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function api(params) {
  const url = "https://commons.wikimedia.org/w/api.php?" + new URLSearchParams({ format: "json", origin: "*", ...params });
  for (let i = 0; i < 4; i++) {
    try {
      const res = await fetch(url, { headers: UA });
      if (res.ok) return await res.json();
    } catch {}
    await sleep(1500 * (i + 1));
  }
  return {};
}

async function members(cat, type) {
  const out = [];
  let cont = {};
  for (let i = 0; i < 4; i++) {
    const d = await api({ action: "query", list: "categorymembers", cmtitle: cat, cmtype: type, cmlimit: "200", ...cont });
    out.push(...(d.query?.categorymembers ?? []).map((m) => m.title));
    if (!d.continue) break;
    cont = d.continue;
    await sleep(150);
  }
  return out;
}

async function findCategory(names) {
  for (const n of names) {
    const exact = await api({ action: "query", titles: `Category:${n}` });
    const page = Object.values(exact.query?.pages ?? {})[0];
    if (page && page.missing === undefined) return `Category:${n}`;
    await sleep(150);
  }
  for (const n of names) {
    const d = await api({ action: "query", list: "search", srnamespace: "14", srlimit: "3", srsearch: n });
    const hit = d.query?.search?.[0]?.title;
    if (hit && hit.toLowerCase().includes(n.split(" ")[0].toLowerCase())) return hit;
    await sleep(150);
  }
  return null;
}

async function info(titles) {
  const res = [];
  for (let i = 0; i < titles.length; i += 40) {
    const d = await api({
      action: "query",
      titles: titles.slice(i, i + 40).join("|"),
      prop: "imageinfo",
      iiprop: "url|size|mime|extmetadata",
      iiurlwidth: "1000",
    });
    for (const p of Object.values(d.query?.pages ?? {})) {
      const ii = p.imageinfo?.[0];
      if (!ii) continue;
      const md = ii.extmetadata ?? {};
      const strip = (s) => String(s ?? "").replace(/<[^>]+>/g, "").trim();
      res.push({
        title: p.title,
        width: ii.width,
        height: ii.height,
        mime: ii.mime,
        thumb: ii.thumburl,
        page: ii.descriptionurl,
        desc: strip(md.ImageDescription?.value).slice(0, 160),
        cats: strip(md.Categories?.value).slice(0, 300),
        artist: strip(md.Artist?.value).slice(0, 120),
        license: strip(md.LicenseShortName?.value),
      });
    }
    await sleep(200);
  }
  return res;
}

const out = {};
for (const [slug, names] of Object.entries(SCHOOLS)) {
  const root = await findCategory(names);
  if (!root) {
    console.log(slug, "NO CATEGORY");
    out[slug] = { category: null, files: [] };
    continue;
  }
  const seenCats = new Set([root]);
  let frontier = [root];
  const files = new Set();
  for (let depth = 0; depth < 2; depth++) {
    const next = [];
    for (const c of frontier) {
      for (const f of await members(c, "file")) files.add(f);
      if (depth < 1) {
        for (const sc of await members(c, "subcat")) {
          if (!seenCats.has(sc) && seenCats.size < 25 && !/hospital|alumni|people|logo|map|stamp|diagram/i.test(sc)) {
            seenCats.add(sc);
            next.push(sc);
          }
        }
      } else {
        for (const sc of await members(c, "subcat")) {
          if (!seenCats.has(sc) && seenCats.size < 25 && !/hospital|alumni|people|logo|map|stamp|diagram/i.test(sc)) {
            seenCats.add(sc);
          }
        }
      }
    }
    frontier = next;
    if (files.size > 400) break;
  }
  const cand = [...files].filter((t) => /\.jpe?g$/i.test(t)).slice(0, 160);
  const infos = (await info(cand)).filter((i) => i.mime === "image/jpeg" && i.width >= 1000);
  out[slug] = { category: root, cats: [...seenCats], files: infos };
  console.log(slug, root, "files", files.size, "usable", infos.length);
}
fs.writeFileSync(process.argv[2], JSON.stringify(out, null, 1));
