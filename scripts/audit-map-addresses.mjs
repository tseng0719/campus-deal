// Audit: resolve every map-enabled deal address with Google's keyless embed and
// compare the resolved place against the stored address.
// Usage: node scripts/audit-map-addresses.mjs <items.json|raw tool output> <out.json>
import fs from "node:fs";

const [, , inFile, outFile] = process.argv;
let raw = fs.readFileSync(inFile, "utf8");
const start = raw.indexOf("[{");
const end = raw.lastIndexOf("}]") + 2;
raw = raw.slice(start, end);
if (raw.includes('\\"')) raw = raw.replaceAll('\\"', '"');
const rows = JSON.parse(raw);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const cache = new Map();

async function resolve(query) {
  if (cache.has(query)) return cache.get(query);
  const url = `https://www.google.com/maps?q=${encodeURIComponent(query)}&z=17&hl=zh-TW&output=embed`;
  let out = { name: null, addr: null, lat: null, lng: null };
  try {
    const res = await fetch(url, { headers: { "user-agent": "Mozilla/5.0" } });
    const html = await res.text();
    const m = html.match(
      /\["0x[0-9a-f]+:0x[0-9a-f]+","([^"]*)",\[(-?\d+\.\d+),(-?\d+\.\d+)\],"\d+"\],"([^"]*)",\["([^"]*)"/,
    );
    if (m) out = { name: m[4], addr: m[5], lat: +m[2], lng: +m[3] };
  } catch (e) {
    out.err = String(e);
  }
  cache.set(query, out);
  await sleep(350);
  return out;
}

const results = [];
for (const row of rows) {
  const r = await resolve(row.address);
  results.push({ ...row, resolved: r });
  process.stdout.write(".");
}
fs.writeFileSync(outFile, JSON.stringify(results, null, 1));
console.log("\ndone", results.length);
