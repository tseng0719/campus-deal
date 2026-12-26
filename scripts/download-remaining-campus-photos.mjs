// Download remaining dual-Taipei campus photos from Wikimedia Commons.
import fs from "node:fs";
import path from "node:path";

const UA = {
  "User-Agent": "CampusDealBot/1.0 (student project; educational reuse)",
};

const FILES = [
  ["mcu", "campus", "Ming Chuan University Taipei Campus main lane 20081101.jpg"],
  ["usc", "campus", "Shih Chien University main gate 20090725b.jpg"],
  ["usc", "sports", "Shih Chien University Gymnasium 2019.jpg"],
  ["ttu", "campus", "Tatung University 20240531.jpg"],
  ["cute", "campus", "China University of Technology TPE.JPG"],
  ["cust", "campus", "CUST Taipei Campus West Entrance 20120721.JPG"],
  ["chihlee", "campus", "Chihlee University of Technology entrance 20170624.jpg"],
  ["hwh", "campus", "Hwa Hsia University of Technology gate, as taken on 23rd September 2020.jpg"],
  ["mmc", "campus", "MKC Sanzhi.jpg"],
  ["hfu", "campus", "Remote view of Huafan University 20251007.jpg"],
  ["ntua", "campus", "台灣藝術大學國際事務處 20150528.jpg"],
  ["tku", "library", "Tamkang University Chueh-sheng Memorial Library 2019-01-23.jpg"],
  ["tku", "sports", "Shao-mo Memorial Natatorium Complex 20250804.jpg"],
  ["tnua", "library", "Taipei National University of the Arts Library 20230624.jpg"],
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function download(title, dest) {
  const url =
    "https://commons.wikimedia.org/wiki/Special:FilePath/" +
    encodeURIComponent(title) +
    "?width=1400";
  for (let i = 0; i < 5; i++) {
    const res = await fetch(url, { headers: UA, redirect: "follow" });
    if (res.ok) {
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length > 15000) {
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        fs.writeFileSync(dest, buf);
        return buf.length;
      }
    }
    await sleep(4000 * (i + 1));
  }
  return 0;
}

const credits = [];
for (const [slug, purpose, title] of FILES) {
  const dest = path.join("public", "campus", "schools", slug, `${purpose}.jpg`);
  if (fs.existsSync(dest) && fs.statSync(dest).size > 15000) {
    console.log("skip", slug, purpose);
    credits.push({ slug, purpose, title, src: `/${dest.replaceAll("\\", "/")}` });
    continue;
  }
  const size = await download(title, dest);
  if (!size) {
    console.log("FAIL", slug, purpose, title);
    continue;
  }
  console.log("ok", slug, purpose, size, title);
  credits.push({ slug, purpose, title, src: `/${dest.replaceAll("\\", "/")}` });
  await sleep(800);
}

fs.writeFileSync(
  "scripts/campus-photo-credits.json",
  JSON.stringify(credits, null, 2),
);
