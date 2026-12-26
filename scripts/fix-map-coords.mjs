// Build SQL that pins every map-enabled deal to a precise campus location.
// Input: audit.json produced by audit-map-addresses.mjs
// Usage: node scripts/fix-map-coords.mjs <audit.json> <out.sql> <report.json>
import fs from "node:fs";

const [, , inFile, outFile, reportFile] = process.argv;
const rows = JSON.parse(fs.readFileSync(inFile, "utf8"));

const FIXED_ADDR = {
  chihlee: "新北市板橋區文化路一段313號",
  hdut: "新北市土城區青雲路380巷1號",
  mcu: "台北市士林區中山北路五段250號",
};
const OLD_ADDR = {
  chihlee: "新北市板橋區四川路二段55號",
  hdut: "新北市土城區自由街2號",
  mcu: "台北市中山區中山北路五段250號",
};

// Google lists these schools under a different name than our data.
// (values taken from Google's own resolution of items for these schools)
const ANCHOR_STATIC = {
  mmc: { name: "馬偕醫學大學", addr: "新北市三芝區中正路三段46號", lat: 25.2517474, lng: 121.4958422 },
  pccu: { name: "中國文化大學", addr: "台北市士林區華岡路55號", lat: 25.1365356, lng: 121.5392733 },
  tku: { name: "淡江大學", addr: "新北市淡水區英專路151號", lat: 25.1740706, lng: 121.4473008 },
  tmu: { name: "臺北醫學大學圖書館", addr: "台北市信義區吳興街250號", lat: 25.0253837, lng: 121.5622794 },
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const cache = new Map();
async function resolve(query) {
  if (cache.has(query)) return cache.get(query);
  const url = `https://www.google.com/maps?q=${encodeURIComponent(query)}&z=17&hl=zh-TW&output=embed`;
  let out = null;
  try {
    const html = await (await fetch(url, { headers: { "user-agent": "Mozilla/5.0" } })).text();
    const m = html.match(
      /\["0x[0-9a-f]+:0x[0-9a-f]+","([^"]*)",\[(-?\d+\.\d+),(-?\d+\.\d+)\],"\d+"\],"([^"]*)",\["([^"]*)"/,
    );
    if (m) out = { name: m[4], addr: m[5], lat: +m[2], lng: +m[3] };
  } catch {}
  cache.set(query, out);
  await sleep(350);
  return out;
}

function km(a, b) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}

const TYPE_RE = /^(.*?)(學生輔導中心|健康中心|圖書館|學務處|體育館|學生宿舍)\s+(.*)$/;
const schools = new Map();
for (const r of rows) {
  if (r.slug === "fju") continue;
  const m = r.address.match(TYPE_RE);
  if (!m) continue;
  if (!schools.has(r.slug)) schools.set(r.slug, { name: m[1], addr: m[3] });
}

// 1) campus anchors
const anchors = {};
for (const [slug, s] of schools) {
  const addr = FIXED_ADDR[slug] ?? s.addr;
  let a;
  if (ANCHOR_STATIC[slug]) {
    a = ANCHOR_STATIC[slug];
  } else {
    a = await resolve(`${s.name} ${addr}`);
    if (!a || !a.name.includes(s.name.replace(/^國立/, "").slice(0, 3))) a = await resolve(s.name);
  }
  anchors[slug] = { school: s.name, addr, ...a };
}

// 2) per item
const report = [];
const sql = [];
const q = (v) => `'${String(v).replaceAll("'", "''")}'`;
for (const r of rows) {
  if (r.slug === "fju") continue;
  const anchor = anchors[r.slug];
  if (!anchor || anchor.lat == null) {
    report.push({ item: r.item, problem: "no anchor" });
    continue;
  }
  let pick = anchor;
  let how = "campus";
  const res = r.resolved;
  const type = r.item.split("-").pop();
  const TYPE_WORDS = {
    library: /圖書館/,
    sports: /體育館|操場/,
    health: /健康|保健/,
    counseling: /輔導/,
    dorm: /宿舍/,
  };
  const typeOk = TYPE_WORDS[type]?.test(res?.name ?? "");
  if (res && res.lat != null && typeOk && km(res, anchor) < 0.8 && res.name !== anchor.name) {
    pick = res;
    how = "specific:" + res.name;
  }
  const newAddr = FIXED_ADDR[r.slug]
    ? r.address.replace(OLD_ADDR[r.slug], FIXED_ADDR[r.slug])
    : r.address;
  sql.push(
    `update public.campus_explore_items set address = ${q(newAddr)}, lat = ${pick.lat}, lng = ${pick.lng} where slug = ${q(r.item)} and university_id = (select id from public.universities where slug = ${q(r.slug)});`,
  );
  report.push({ item: r.item, how, lat: pick.lat, lng: pick.lng, anchor: anchor.name, anchorAddr: anchor.addr });
}
fs.writeFileSync(outFile, sql.join("\n") + "\n");
fs.writeFileSync(reportFile, JSON.stringify({ anchors, report }, null, 1));
console.log(Object.entries(anchors).map(([k, v]) => `${k}: ${v.name} | ${v.addr} | ${v.lat},${v.lng}`).join("\n"));
console.log("sql lines", sql.length);
