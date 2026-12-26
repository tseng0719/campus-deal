// Merge both discovery passes and pick the best photo per school/purpose.
// Usage: node scripts/pick-campus-photos.mjs <photos.json> <photos2.json> <picks.json>
import fs from "node:fs";

const [, , f1, f2, outFile] = process.argv;
const p1 = JSON.parse(fs.readFileSync(f1, "utf8"));
const p2 = JSON.parse(fs.readFileSync(f2, "utf8"));

const PEOPLE = /ceremony|graduation|portrait|rally|meeting|speech|award|guest|concert|protest|festival|parade|dance|performance|team|group|典禮|頒獎|合影|會議|畢業|演唱|運動會|比賽|競賽|遊行|活動|poster|logo|diagram|sign\b|plaque|statue|bust|雕像|銅像/i;
const RULES = {
  library: /library|圖書館/i,
  sports: /gym|stadium|athletic|sports|track|swimming|體育|運動場|球場|操場|游泳/i,
  dorm: /dorm|宿舍|residence hall/i,
  campus: /gate|entrance|main building|campus|校門|大門|校園|校舍|hall|building|樓|館|tower/i,
};

const slugs = new Set([...Object.keys(p1), ...Object.keys(p2)]);
const picks = {};
for (const slug of slugs) {
  const pool = new Map();
  for (const [purpose, list] of Object.entries(p1[slug] ?? {})) {
    for (const c of list) pool.set(c.title, { ...c, hint: purpose });
  }
  for (const c of p2[slug]?.files ?? []) if (!pool.has(c.title)) pool.set(c.title, c);
  const all = [...pool.values()].filter((c) => c.thumb && !PEOPLE.test(`${c.title} ${c.desc}`));
  picks[slug] = {};
  const used = new Set();
  for (const purpose of ["library", "sports", "dorm", "campus"]) {
    const re = RULES[purpose];
    let list = all.filter((c) => !used.has(c.title) && re.test(c.title)).sort((a, b) => b.width * b.height - a.width * a.height);
    if (purpose === "campus") {
      const prefer = list.filter((c) => /gate|entrance|校門|大門|campus|校園|main building/i.test(c.title) && !RULES.library.test(c.title) && !RULES.sports.test(c.title) && !RULES.dorm.test(c.title));
      list = prefer.length ? prefer : list.filter((c) => !RULES.library.test(c.title) && !RULES.sports.test(c.title) && !RULES.dorm.test(c.title));
    }
    const top = list[0];
    if (top) {
      used.add(top.title);
      picks[slug][purpose] = top;
    }
  }
  console.log(
    slug.padEnd(8),
    ["campus", "library", "sports", "dorm"]
      .map((p) => `${p}:${picks[slug][p] ? picks[slug][p].title.replace("File:", "").slice(0, 55) : "-"}`)
      .join(" | "),
  );
}
fs.writeFileSync(outFile, JSON.stringify(picks, null, 1));
