import type { CountyInsetId, TaiwanCountyFeature } from "@/lib/taiwan-counties";

export type Point = { x: number; y: number };
export type BBox = { minX: number; minY: number; maxX: number; maxY: number };
export type ViewBox = { x: number; y: number; w: number; h: number };

const LAT0 = (23.8 * Math.PI) / 180;
const COS_LAT0 = Math.cos(LAT0);

export const NATIONAL_VIEW: ViewBox = { x: 0, y: 0, w: 760, h: 940 };
export const MAIN_FRAME = { x: 176, y: 36, w: 556, h: 868 };
export const INSET_FRAMES: Record<
  CountyInsetId,
  { x: number; y: number; w: number; h: number }
> = {
  matsu: { x: 16, y: 36, w: 144, h: 128 },
  kinmen: { x: 16, y: 180, w: 144, h: 128 },
  diaoyu: { x: 16, y: 324, w: 144, h: 112 },
  dongsha: { x: 16, y: 452, w: 144, h: 112 },
  taiping: { x: 16, y: 580, w: 144, h: 112 },
};

export function projectLngLat(lng: number, lat: number): Point {
  return { x: lng * COS_LAT0, y: -lat };
}

export function emptyBBox(): BBox {
  return { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
}

export function expandBBox(box: BBox, point: Point) {
  box.minX = Math.min(box.minX, point.x);
  box.minY = Math.min(box.minY, point.y);
  box.maxX = Math.max(box.maxX, point.x);
  box.maxY = Math.max(box.maxY, point.y);
}

export function bboxOfProjected(polygons: number[][][][]): BBox {
  const box = emptyBBox();
  for (const polygon of polygons) {
    for (const ring of polygon) {
      for (const [lng, lat] of ring) {
        expandBBox(box, projectLngLat(lng, lat));
      }
    }
  }
  return box;
}

export function fitPoint(point: Point, source: BBox, frame: ViewBox): Point {
  const srcW = Math.max(source.maxX - source.minX, 0.0001);
  const srcH = Math.max(source.maxY - source.minY, 0.0001);
  const scale = Math.min(frame.w / srcW, frame.h / srcH);
  const offsetX = frame.x + (frame.w - srcW * scale) / 2;
  const offsetY = frame.y + (frame.h - srcH * scale) / 2;
  return {
    x: offsetX + (point.x - source.minX) * scale,
    y: offsetY + (point.y - source.minY) * scale,
  };
}

export function largestPolygon(polygons: number[][][][]) {
  return polygons.reduce<number[][][] | null>((best, polygon) => {
    if (!best) return polygon;
    const current = bboxOfProjected([polygon]);
    const previous = bboxOfProjected([best]);
    const currentArea =
      (current.maxX - current.minX) * (current.maxY - current.minY);
    const previousArea =
      (previous.maxX - previous.minX) * (previous.maxY - previous.minY);
    return currentArea > previousArea ? polygon : best;
  }, null);
}

export function labelPointForPolygons(
  polygons: number[][][][],
  source: BBox,
  frame: ViewBox,
) {
  const polygon = largestPolygon(polygons);
  if (!polygon) return null;
  const box = bboxOfProjected([polygon]);
  return {
    point: fitPoint(
      { x: (box.minX + box.maxX) / 2, y: (box.minY + box.maxY) / 2 },
      source,
      frame,
    ),
    width: Math.abs(
      fitPoint({ x: box.maxX, y: box.minY }, source, frame).x -
        fitPoint({ x: box.minX, y: box.minY }, source, frame).x,
    ),
  };
}

export function pathFromPolygons(
  polygons: number[][][][],
  source: BBox,
  frame: ViewBox,
) {
  return polygons
    .map((polygon) =>
      polygon
        .map((ring) => {
          if (!ring.length) return "";
          return (
            ring
              .map(([lng, lat], index) => {
                const point = fitPoint(projectLngLat(lng, lat), source, frame);
                return `${index === 0 ? "M" : "L"}${point.x.toFixed(2)} ${point.y.toFixed(2)}`;
              })
              .join(" ") + " Z"
          );
        })
        .join(" "),
    )
    .join(" ");
}

export function mergeBBox(a: BBox, b: BBox): BBox {
  return {
    minX: Math.min(a.minX, b.minX),
    minY: Math.min(a.minY, b.minY),
    maxX: Math.max(a.maxX, b.maxX),
    maxY: Math.max(a.maxY, b.maxY),
  };
}

export function nationalMainBBox(features: TaiwanCountyFeature[]) {
  return features.reduce((box, feature) => {
    if (!feature.main.length) return box;
    return mergeBBox(box, bboxOfProjected(feature.main));
  }, emptyBBox());
}

export function campusRegionView(
  features: TaiwanCountyFeature[],
  mainBBox: BBox,
  codes: string[],
): ViewBox {
  const selected = features.filter((feature) =>
    codes.includes(feature.properties.code),
  );
  const box = selected.reduce((acc, feature) => {
    const polygons = feature.main.length
      ? feature.main
      : Object.values(feature.insets).flatMap((value) => value ?? []);
    if (!polygons.length) return acc;
    return mergeBBox(acc, bboxOfProjected(polygons));
  }, emptyBBox());
  const pad = 22;
  const topLeft = fitPoint({ x: box.minX, y: box.minY }, mainBBox, MAIN_FRAME);
  const bottomRight = fitPoint({ x: box.maxX, y: box.maxY }, mainBBox, MAIN_FRAME);
  const x = Math.min(topLeft.x, bottomRight.x) - pad;
  const y = Math.min(topLeft.y, bottomRight.y) - pad;
  const w = Math.abs(bottomRight.x - topLeft.x) + pad * 2;
  const h = Math.abs(bottomRight.y - topLeft.y) + pad * 2;
  return { x, y, w, h };
}

export function dualTaipeiView(
  features: TaiwanCountyFeature[],
  mainBBox: BBox,
): ViewBox {
  return campusRegionView(features, mainBBox, ["TW-TPE", "TW-NWT"]);
}

export function interpolateView(from: ViewBox, to: ViewBox, t: number): ViewBox {
  return {
    x: from.x + (to.x - from.x) * t,
    y: from.y + (to.y - from.y) * t,
    w: from.w + (to.w - from.w) * t,
    h: from.h + (to.h - from.h) * t,
  };
}

export function easeOutCubic(t: number) {
  return 1 - (1 - t) ** 3;
}
