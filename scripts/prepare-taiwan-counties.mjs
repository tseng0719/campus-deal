import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const source = JSON.parse(readFileSync("public/geo/tw-counties.geojson", "utf8"));

const MAIN = { minLng: 119.25, maxLng: 122.15, minLat: 21.7, maxLat: 25.7 };

function polygonsOf(geometry) {
  return geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
}

function ringBBox(ring) {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const [x, y] of ring) {
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x);
    maxY = Math.max(maxY, y);
  }
  return { minX, minY, maxX, maxY, cx: (minX + maxX) / 2, cy: (minY + maxY) / 2 };
}

function polygonBBox(polygon) {
  return ringBBox(polygon[0] ?? []);
}

function isMainPart(bbox) {
  return (
    bbox.cx >= MAIN.minLng &&
    bbox.cx <= MAIN.maxLng &&
    bbox.cy >= MAIN.minLat &&
    bbox.cy <= MAIN.maxLat
  );
}

function insetIdFor(code, bbox) {
  if (code === "TW-KIN") return "kinmen";
  if (code === "TW-LIE") return "matsu";
  if (code === "TW-ILA" && bbox.cx > 122.2) return "diaoyu";
  if (code === "TW-KHH" && bbox.cy < 15) return "taiping";
  if (code === "TW-KHH" && bbox.cx < 118) return "dongsha";
  return "other";
}

function perpendicularDistance(point, start, end) {
  const dx = end[0] - start[0];
  const dy = end[1] - start[1];
  if (dx === 0 && dy === 0) {
    return Math.hypot(point[0] - start[0], point[1] - start[1]);
  }
  const t =
    ((point[0] - start[0]) * dx + (point[1] - start[1]) * dy) / (dx * dx + dy * dy);
  return Math.hypot(point[0] - (start[0] + t * dx), point[1] - (start[1] + t * dy));
}

function simplifyRing(ring, tolerance) {
  if (ring.length <= 4) return ring;
  const closed =
    ring[0][0] === ring[ring.length - 1][0] && ring[0][1] === ring[ring.length - 1][1];
  const points = closed ? ring.slice(0, -1) : ring.slice();

  const keep = new Array(points.length).fill(false);
  keep[0] = true;
  keep[points.length - 1] = true;

  const stack = [[0, points.length - 1]];
  while (stack.length) {
    const [start, end] = stack.pop();
    let maxDist = 0;
    let index = -1;
    for (let i = start + 1; i < end; i += 1) {
      const dist = perpendicularDistance(points[i], points[start], points[end]);
      if (dist > maxDist) {
        maxDist = dist;
        index = i;
      }
    }
    if (maxDist > tolerance && index !== -1) {
      keep[index] = true;
      stack.push([start, index], [index, end]);
    }
  }

  const simplified = points.filter((_, i) => keep[i]);
  if (simplified.length < 3) return ring;
  simplified.push(simplified[0]);
  return simplified.map(([x, y]) => [Number(x.toFixed(5)), Number(y.toFixed(5))]);
}

function simplifyPolygon(polygon, tolerance) {
  return polygon
    .map((ring) => simplifyRing(ring, tolerance))
    .filter((ring) => ring.length >= 4);
}

function areaish(bbox) {
  return Math.max(0, bbox.maxX - bbox.minX) * Math.max(0, bbox.maxY - bbox.minY);
}

const features = source.features.map((feature) => {
  const code = feature.properties.COUNTYCODE;
  const name = feature.properties.COUNTYNAME;
  const tolerance = code === "TW-TPE" || code === "TW-NWT" ? 0.00012 : 0.00045;
  const main = [];
  const insets = {};

  for (const polygon of polygonsOf(feature.geometry)) {
    const bbox = polygonBBox(polygon);
    if (code === "TW-PEN" && areaish(bbox) < 0.000008 && main.length > 0) {
      continue;
    }
    if (code === "TW-ILA" && bbox.cx > 122.2 && (areaish(bbox) < 0.00002 || bbox.cx > 124.2)) {
      continue;
    }
    const simplified = simplifyPolygon(polygon, isMainPart(bbox) ? tolerance : 0.0002);
    if (!simplified.length) continue;
    if (isMainPart(bbox)) {
      main.push(simplified);
    } else {
      const inset = insetIdFor(code, bbox);
      insets[inset] ??= [];
      insets[inset].push(simplified);
    }
  }

  return {
    type: "Feature",
    properties: { code, name },
    main,
    insets,
  };
});

mkdirSync("public/geo", { recursive: true });
const out = {
  source: "內政部國土測繪中心直轄市、縣市界線，經 geo.maderaojen.me 轉為 GeoJSON",
  features,
};
writeFileSync("public/geo/tw-counties.json", JSON.stringify(out));
const bytes = Buffer.byteLength(JSON.stringify(out));
console.log(
  JSON.stringify({
    features: features.length,
    bytes,
    summary: features.map((f) => ({
      code: f.properties.code,
      name: f.properties.name,
      main: f.main.length,
      insets: Object.fromEntries(
        Object.entries(f.insets).map(([key, value]) => [key, value.length]),
      ),
    })),
  }),
);
