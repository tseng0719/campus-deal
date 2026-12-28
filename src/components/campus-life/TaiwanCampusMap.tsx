"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { getCampusCoord } from "@/lib/campus-coords";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { localizePlace } from "@/lib/i18n/localize";
import {
  campusMapRegionFor,
  COUNTY_LABELS,
  countyCodeForRegion,
  INSET_META,
  isOpenCounty,
  type CampusMapRegion,
  type CountyCode,
  type CountyInsetId,
  type TaiwanCountyCollection,
  type TaiwanCountyFeature,
} from "@/lib/taiwan-counties";
import {
  bboxOfProjected,
  campusRegionView,
  easeOutCubic,
  fitPoint,
  INSET_FRAMES,
  interpolateView,
  labelPointForPolygons,
  MAIN_FRAME,
  NATIONAL_VIEW,
  nationalMainBBox,
  pathFromPolygons,
  projectLngLat,
  type ViewBox,
} from "@/lib/taiwan-projection";
import type { University } from "@/lib/types";
import { cn } from "@/lib/utils";

const OPEN_FILL = "#6d8f72";
const OPEN_FILL_HOVER = "#58785d";
const OPEN_FILL_TPE = "#5f8364";
const OPEN_FILL_TPE_HOVER = "#4c6d52";
const CLOSED_FILL = "#eadfcb";
const CLOSED_FILL_HOVER = "#ddd0b8";
const STROKE = "#4f675c";
const OCEAN = "#c9dde3";
const OPEN_LABEL = "#fff8ee";
const CLOSED_LABEL = "#314d45";
const MAP_CREAM = "#f7f1e4";

type MapMode = "national" | "campus";

type SchoolPin = {
  university: University;
  x: number;
  y: number;
};

type Cluster = {
  id: string;
  x: number;
  y: number;
  pins: SchoolPin[];
};

const copy = {
  "zh-TW": {
    mapTitle: "台灣校園優惠地圖",
    mapLead: "點選已開放縣市進入校園地圖。其他縣市尚未開放。",
    closed: "尚未開放，敬請期待",
    back: "返回全台地圖",
    all: "全部",
    search: "搜尋學校",
    enter: "進入優惠頁面",
    schools: "校園地標",
    selected: "點選地標查看校園資訊",
    comingSoon: "此校校園優惠尚未開放",
    loading: "載入行政區圖資中…",
    loadError: "地圖資料載入失敗，請稍後再試。",
    cluster: (n: number) => `${n} 所學校`,
    openLegend: "已開放校園優惠",
    closedLegend: "尚未開放",
    pickSchool: "選擇學校",
  },
  en: {
    mapTitle: "Taiwan campus deals map",
    mapLead: "Select an open county to enter the campus map. Other counties are not open yet.",
    closed: "Not open yet. Please stay tuned.",
    back: "Back to Taiwan map",
    all: "All",
    search: "Search schools",
    enter: "Open campus deals",
    schools: "Campus landmarks",
    selected: "Select a landmark to view campus info",
    comingSoon: "Campus deals for this school are not open yet",
    loading: "Loading administrative boundaries…",
    loadError: "Could not load map data. Please try again later.",
    cluster: (n: number) => `${n} schools`,
    openLegend: "Campus deals open",
    closedLegend: "Not open yet",
    pickSchool: "Choose a school",
  },
} as const;

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function countyFill(code: string, hovered: boolean, selected: boolean) {
  const active = hovered || selected;
  if (code === "TW-TPE") return active ? OPEN_FILL_TPE_HOVER : OPEN_FILL_TPE;
  if (isOpenCounty(code)) return active ? OPEN_FILL_HOVER : OPEN_FILL;
  return active ? CLOSED_FILL_HOVER : CLOSED_FILL;
}

function countyName(code: CountyCode, locale: "zh-TW" | "en") {
  return locale === "en" ? COUNTY_LABELS[code].en : COUNTY_LABELS[code].zh;
}

function projectToFrame(
  x: number,
  y: number,
  viewBox: ViewBox,
  frameW: number,
  frameH: number,
) {
  if (!frameW || !frameH) return { left: 0, top: 0 };
  const scale = Math.min(frameW / viewBox.w, frameH / viewBox.h);
  const drawnW = viewBox.w * scale;
  const drawnH = viewBox.h * scale;
  return {
    left: (frameW - drawnW) / 2 + (x - viewBox.x) * scale,
    top: (frameH - drawnH) / 2 + (y - viewBox.y) * scale,
  };
}

export function TaiwanCampusMap({ universities }: { universities: University[] }) {
  const { locale } = useLocale();
  const t = copy[locale];
  const frameRef = useRef<HTMLDivElement>(null);
  const [data, setData] = useState<TaiwanCountyCollection | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [viewBox, setViewBox] = useState<ViewBox>(NATIONAL_VIEW);
  const [mode, setMode] = useState<MapMode>("national");
  const [hovered, setHovered] = useState<CountyCode | null>(null);
  const [selectedCounty, setSelectedCounty] = useState<CountyCode | null>(null);
  const [activeRegion, setActiveRegion] = useState<CampusMapRegion | null>(null);
  const [closedNotice, setClosedNotice] = useState("");
  const [cityFilter, setCityFilter] = useState<"all" | CountyCode>("all");
  const [query, setQuery] = useState("");
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [clusterFocus, setClusterFocus] = useState<string | null>(null);
  const [pinsReady, setPinsReady] = useState(false);
  const [frameSize, setFrameSize] = useState({ w: 0, h: 0 });
  const [animation, setAnimation] = useState<{
    id: number;
    from: ViewBox;
    target: ViewBox;
    nextMode: MapMode;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/geo/tw-counties.json")
      .then((response) => {
        if (!response.ok) throw new Error("map");
        return response.json();
      })
      .then((json: TaiwanCountyCollection) => {
        if (!cancelled) setData(json);
      })
      .catch(() => {
        if (!cancelled) setLoadError(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const prepared = useMemo(() => {
    if (!data) return null;
    const mainBBox = nationalMainBBox(data.features);
    const paths = data.features.map((feature) => {
      const label = feature.main.length
        ? labelPointForPolygons(feature.main, mainBBox, MAIN_FRAME)
        : null;
      return {
        feature,
        mainPath: feature.main.length
          ? pathFromPolygons(feature.main, mainBBox, MAIN_FRAME)
          : "",
        label,
        insetPaths: (Object.keys(feature.insets) as CountyInsetId[]).flatMap((insetId) => {
          const polygons = feature.insets[insetId];
          if (!polygons?.length) return [];
          const frame = INSET_FRAMES[insetId];
          return [
            {
              insetId,
              d: pathFromPolygons(polygons, bboxOfProjected(polygons), {
                x: frame.x + 10,
                y: frame.y + 22,
                w: frame.w - 20,
                h: frame.h - 32,
              }),
            },
          ];
        }),
      };
    });
    return { mainBBox, paths };
  }, [data]);

  const schools = useMemo(() => {
    if (!prepared) return [];
    const regionCodes = activeRegion?.codes ?? [];
    return universities
      .filter((university) => {
        const code = countyCodeForRegion(university.region || university.city);
        if (!code || !isOpenCounty(code)) return false;
        if (regionCodes.length && !regionCodes.includes(code)) return false;
        if (cityFilter !== "all" && code !== cityFilter) return false;
        const needle = query.trim().toLowerCase();
        if (!needle) return true;
        return `${university.nameZh} ${university.nameEn} ${university.slug}`
          .toLowerCase()
          .includes(needle);
      })
      .map((university) => {
        const coord = getCampusCoord(university.slug ?? "");
        const point = fitPoint(
          projectLngLat(coord.lng, coord.lat),
          prepared.mainBBox,
          MAIN_FRAME,
        );
        return { university, x: point.x, y: point.y };
      });
  }, [universities, prepared, cityFilter, query, activeRegion]);

  const selectedSchool =
    schools.find((pin) => pin.university.slug === selectedSlug)?.university ??
    universities.find((university) => university.slug === selectedSlug) ??
    null;

  function animateTo(target: ViewBox, nextMode: MapMode) {
    setMode(nextMode);
    if (nextMode === "national" || mode === "national") setPinsReady(false);
    if (prefersReducedMotion()) {
      setViewBox(target);
      setPinsReady(nextMode === "campus");
      setAnimation(null);
      return;
    }
    setAnimation((current) => ({
      id: (current?.id ?? 0) + 1,
      from: viewBox,
      target,
      nextMode,
    }));
  }

  useEffect(() => {
    if (!animation) return;
    const duration = 680;
    let frame = 0;
    let start = 0;
    frame = requestAnimationFrame(function tick(now) {
      if (!start) start = now;
      const t = Math.min(1, (now - start) / duration);
      setViewBox(interpolateView(animation.from, animation.target, easeOutCubic(t)));
      if (t < 1) {
        frame = requestAnimationFrame(tick);
      } else if (animation.nextMode === "campus") {
        setPinsReady(true);
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [animation]);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const observer = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (!rect) return;
      setFrameSize({ w: rect.width, h: rect.height });
    });
    observer.observe(frame);
    return () => observer.disconnect();
  }, [prepared, mode]);

  function handleCounty(feature: TaiwanCountyFeature) {
    const code = feature.properties.code;
    setSelectedCounty(code);
    setSelectedSlug(null);
    setClusterFocus(null);
    const region = campusMapRegionFor(code);
    if (!region || !prepared || !data) {
      setClosedNotice(`${feature.properties.name}：${t.closed}`);
      if (mode === "national") setActiveRegion(null);
      return;
    }
    setClosedNotice("");
    setActiveRegion(region);
    setCityFilter("all");
    animateTo(campusRegionView(data.features, prepared.mainBBox, region.codes), "campus");
    frameRef.current?.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "nearest",
    });
  }

  function resetNational() {
    setCityFilter("all");
    setSelectedSlug(null);
    setClusterFocus(null);
    setClosedNotice("");
    setActiveRegion(null);
    setSelectedCounty(null);
    setPinsReady(false);
    animateTo(NATIONAL_VIEW, "national");
  }

  const clusters = useMemo(() => {
    if (mode !== "campus" || !prepared) return [] as Cluster[];
    const remaining = [...schools];
    const groups: Cluster[] = [];
    const threshold = clusterFocus ? viewBox.w * 0.02 : viewBox.w * 0.045;
    while (remaining.length) {
      const seed = remaining.shift()!;
      const pins = [seed];
      for (let i = remaining.length - 1; i >= 0; i -= 1) {
        const other = remaining[i];
        if (Math.hypot(seed.x - other.x, seed.y - other.y) <= threshold) {
          pins.push(other);
          remaining.splice(i, 1);
        }
      }
      groups.push({
        id: pins.map((pin) => pin.university.slug).join("-"),
        x: pins.reduce((sum, pin) => sum + pin.x, 0) / pins.length,
        y: pins.reduce((sum, pin) => sum + pin.y, 0) / pins.length,
        pins,
      });
    }
    return groups;
  }, [mode, schools, viewBox, clusterFocus, prepared]);

  function zoomToCluster(cluster: Cluster) {
    setClusterFocus(cluster.id);
    const pad = 46;
    animateTo(
      {
        x: cluster.x - pad,
        y: cluster.y - pad,
        w: pad * 2,
        h: pad * 2,
      },
      "campus",
    );
  }

  const showPins = mode === "campus" && pinsReady;
  const regionCodes = activeRegion?.codes ?? [];
  const insetOpacity = mode === "national" && viewBox.w > 500 ? 1 : 0;
  const hoveredName = hovered
    ? data?.features.find((feature) => feature.properties.code === hovered)?.properties.name
    : null;

  return (
    <section className="relative mt-10" aria-labelledby="campus-map-title">
      <div
        className="relative overflow-hidden rounded-[2rem] px-3 py-5 md:px-6 md:py-7"
        style={{ background: MAP_CREAM }}
      >
        <DecorLayer dual={mode === "campus"} />
        <div className="relative z-10">
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 id="campus-map-title" className="magazine-title text-3xl">
                {t.mapTitle}
              </h2>
              <span className="magazine-underline" />
              <p className="mt-3 max-w-xl text-sm leading-7 text-brand-muted md:text-base">
                {t.mapLead}
              </p>
            </div>
            {mode === "campus" ? (
              <button
                type="button"
                onClick={resetNational}
                className="inline-flex rounded-full bg-brand-deep px-4 py-2 text-sm text-brand-cream"
              >
                {t.back}
              </button>
            ) : null}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-brand-muted">
            <span className="inline-flex items-center gap-2">
              <span
                className="h-3 w-3 rounded-sm border border-[#4f675c]/35"
                style={{ background: OPEN_FILL }}
              />
              {t.openLegend}
            </span>
            <span className="inline-flex items-center gap-2">
              <span
                className="h-3 w-3 rounded-sm border border-[#4f675c]/35"
                style={{ background: CLOSED_FILL }}
              />
              {t.closedLegend}
            </span>
            {hoveredName ? <span className="text-brand-deep">{hoveredName}</span> : null}
          </div>

          {mode === "campus" ? (
            <div className="mt-5 flex flex-col gap-3 md:flex-row md:items-center">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCityFilter("all");
                    setSelectedSlug(null);
                    setClusterFocus(null);
                    if (prepared && data && activeRegion) {
                      animateTo(
                        campusRegionView(data.features, prepared.mainBBox, activeRegion.codes),
                        "campus",
                      );
                    }
                  }}
                  className={cn(
                    "rounded-full px-4 py-2 text-sm",
                    cityFilter === "all"
                      ? "bg-brand-deep text-brand-cream"
                      : "bg-white/70 text-brand-deep",
                  )}
                >
                  {t.all}
                </button>
                {(activeRegion?.codes ?? []).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => {
                      setCityFilter(code);
                      setSelectedSlug(null);
                      setClusterFocus(null);
                      if (prepared && data && activeRegion) {
                        animateTo(
                          campusRegionView(data.features, prepared.mainBBox, activeRegion.codes),
                          "campus",
                        );
                      }
                    }}
                    className={cn(
                      "rounded-full px-4 py-2 text-sm",
                      cityFilter === code
                        ? "bg-brand-deep text-brand-cream"
                        : "bg-white/70 text-brand-deep",
                    )}
                  >
                    {countyName(code, locale)}
                  </button>
                ))}
              </div>
              <label className="sr-only" htmlFor="campus-map-search">
                {t.search}
              </label>
              <input
                id="campus-map-search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t.search}
                className="field-input mt-0 max-w-sm"
              />
            </div>
          ) : null}

          <div
            className={cn(
              "mt-5 grid gap-5",
              mode === "campus" ? "lg:grid-cols-[minmax(0,1.35fr)_minmax(16rem,0.65fr)]" : "",
            )}
          >
            <div
              ref={frameRef}
              className={cn(
                "relative w-full overflow-hidden rounded-[1.5rem]",
                mode === "campus"
                  ? "h-[min(62vh,540px)] min-h-[320px]"
                  : "h-[min(74vh,720px)] min-h-[420px]",
              )}
              style={{ background: OCEAN }}
            >
              {closedNotice ? (
                <p
                  role="status"
                  className="status-banner absolute left-1/2 top-3 z-30 max-w-[90%] -translate-x-1/2 text-sm font-medium shadow-sm"
                >
                  {closedNotice}
                </p>
              ) : null}

              {loadError ? (
                <p className="p-6 text-brand-muted">{t.loadError}</p>
              ) : !prepared ? (
                <p className="p-6 text-brand-muted">{t.loading}</p>
              ) : (
                <>
                  <svg
                    viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.w} ${viewBox.h}`}
                    preserveAspectRatio="xMidYMid meet"
                    className="h-full w-full"
                    role="group"
                    aria-label={t.mapTitle}
                  >
                    <rect
                      x={NATIONAL_VIEW.x}
                      y={NATIONAL_VIEW.y}
                      width={NATIONAL_VIEW.w}
                      height={NATIONAL_VIEW.h}
                      fill={OCEAN}
                    />
                    {(Object.keys(INSET_FRAMES) as CountyInsetId[]).map((insetId) => {
                      const frame = INSET_FRAMES[insetId];
                      return (
                        <g
                          key={insetId}
                          opacity={insetOpacity}
                          pointerEvents="none"
                        >
                          <rect
                            x={frame.x}
                            y={frame.y}
                            width={frame.w}
                            height={frame.h}
                            rx="16"
                            fill="#fffaf2"
                            stroke="#d8cbb8"
                          />
                        </g>
                      );
                    })}
                    {prepared.paths.map(({ feature, mainPath, insetPaths, label }) => {
                      const code = feature.properties.code;
                      const active = hovered === code || selectedCounty === code;
                      const showLabel =
                        mode === "national" &&
                        label &&
                        (label.width > 22 || isOpenCounty(code));
                      return (
                        <g key={code}>
                          {mainPath ? (
                            <path
                              d={mainPath}
                              fill={countyFill(code, hovered === code, selectedCounty === code)}
                              stroke={STROKE}
                              strokeWidth={active ? 1.6 : 0.9}
                              className="cursor-pointer outline-none"
                              tabIndex={0}
                              role="button"
                              aria-label={feature.properties.name}
                              aria-pressed={selectedCounty === code}
                              onMouseEnter={() => setHovered(code)}
                              onMouseLeave={() => setHovered(null)}
                              onFocus={() => setHovered(code)}
                              onBlur={() => setHovered(null)}
                              onClick={() => handleCounty(feature)}
                              onKeyDown={(event) => {
                                if (event.key === "Enter" || event.key === " ") {
                                  event.preventDefault();
                                  handleCounty(feature);
                                }
                              }}
                            />
                          ) : null}
                          {insetPaths.map((inset) => (
                            <path
                              key={`${code}-${inset.insetId}`}
                              d={inset.d}
                              fill={countyFill(code, hovered === code, selectedCounty === code)}
                              stroke={STROKE}
                              strokeWidth={1}
                              className="cursor-pointer outline-none"
                              tabIndex={mode === "national" ? 0 : -1}
                              role="button"
                              aria-label={`${feature.properties.name} ${
                                locale === "en"
                                  ? INSET_META[inset.insetId].labelEn
                                  : INSET_META[inset.insetId].labelZh
                              }`}
                              opacity={insetOpacity}
                              pointerEvents={insetOpacity ? "auto" : "none"}
                              onMouseEnter={() => setHovered(code)}
                              onMouseLeave={() => setHovered(null)}
                              onClick={() => handleCounty(feature)}
                              onKeyDown={(event) => {
                                if (event.key === "Enter" || event.key === " ") {
                                  event.preventDefault();
                                  handleCounty(feature);
                                }
                              }}
                            />
                          ))}
                          {showLabel && label ? (
                            <text
                              x={label.point.x}
                              y={label.point.y}
                              textAnchor="middle"
                              dominantBaseline="middle"
                              fill={isOpenCounty(code) ? OPEN_LABEL : CLOSED_LABEL}
                              fontSize={label.width > 40 ? 12 : 10}
                              pointerEvents="none"
                            >
                              {countyName(code, locale)}
                            </text>
                          ) : null}
                        </g>
                      );
                    })}
                    {(Object.keys(INSET_FRAMES) as CountyInsetId[]).map((insetId) => {
                      const frame = INSET_FRAMES[insetId];
                      return (
                        <text
                          key={`${insetId}-label`}
                          x={frame.x + 12}
                          y={frame.y + 16}
                          fill="#5f6f67"
                          fontSize="11"
                          opacity={insetOpacity}
                          pointerEvents="none"
                        >
                          {locale === "en"
                            ? INSET_META[insetId].labelEn
                            : INSET_META[insetId].labelZh}
                        </text>
                      );
                    })}
                    {mode === "campus"
                      ? prepared.paths
                          .filter((item) =>
                            regionCodes.includes(item.feature.properties.code),
                          )
                          .map((item) =>
                            item.label ? (
                              <text
                                key={`${item.feature.properties.code}-campus-label`}
                                x={item.label.point.x}
                                y={item.label.point.y}
                                textAnchor="middle"
                                fill={OPEN_LABEL}
                                fontSize="11"
                                pointerEvents="none"
                              >
                                {item.feature.properties.name}
                              </text>
                            ) : null,
                          )
                      : null}
                  </svg>

                  {showPins
                    ? clusters.map((cluster, index) => {
                        const point = projectToFrame(
                          cluster.x,
                          cluster.y,
                          viewBox,
                          frameSize.w,
                          frameSize.h,
                        );
                        if (cluster.pins.length > 1 && !clusterFocus) {
                          return (
                            <button
                              key={cluster.id}
                              type="button"
                              className="campus-pin absolute z-20 -translate-x-1/2 -translate-y-full"
                              style={{ left: point.left, top: point.top }}
                              aria-label={t.cluster(cluster.pins.length)}
                              onClick={() => zoomToCluster(cluster)}
                            >
                              <span
                                className="campus-pin-enter flex h-11 w-11 items-center justify-center rounded-full bg-brand-butter text-sm font-semibold text-brand-deep shadow-[0_0_0_2px_#fff8ee]"
                                style={{
                                  ["--pin-delay" as string]: `${Math.min(index * 40, 250)}ms`,
                                }}
                              >
                                {cluster.pins.length}
                              </span>
                            </button>
                          );
                        }
                        return cluster.pins.map((pin, pinIndex) => {
                          const pinPoint = projectToFrame(
                            pin.x,
                            pin.y,
                            viewBox,
                            frameSize.w,
                            frameSize.h,
                          );
                          const selected = selectedSlug === pin.university.slug;
                          const open = Boolean(pin.university.exploreOpen);
                          return (
                            <button
                              key={pin.university.id}
                              type="button"
                              className="campus-pin absolute z-20 -translate-x-1/2 -translate-y-full"
                              style={{ left: pinPoint.left, top: pinPoint.top }}
                              aria-label={
                                locale === "en"
                                  ? pin.university.nameEn
                                  : pin.university.nameZh
                              }
                              aria-pressed={selected}
                              onClick={() => setSelectedSlug(pin.university.slug ?? null)}
                            >
                              <span
                                className="campus-pin-enter block"
                                style={{
                                  ["--pin-delay" as string]: `${Math.min((index + pinIndex) * 40, 250)}ms`,
                                }}
                              >
                                <Image
                                  src={
                                    selected
                                      ? "/campus-map-assets/pins/pin-selected-ink.png"
                                      : open
                                        ? "/campus-map-assets/pins/pin-default-terra.png"
                                        : "/campus-map-assets/pins/pin-inactive-stone.png"
                                  }
                                  alt=""
                                  width={44}
                                  height={56}
                                />
                              </span>
                            </button>
                          );
                        });
                      })
                    : null}
                </>
              )}
            </div>

            {mode === "campus" ? (
              <SchoolPanel
                school={selectedSchool}
                locale={locale}
                enterLabel={t.enter}
                selectedLabel={t.selected}
                comingSoon={t.comingSoon}
                pickSchool={t.pickSchool}
                schools={schools.map((pin) => pin.university)}
                selectedSlug={selectedSlug}
                onSelect={setSelectedSlug}
              />
            ) : null}
          </div>

          {mode === "campus" ? (
            <div className="mt-5">
              <h3 className="font-serif text-xl text-brand-deep">{t.schools}</h3>
              <ul className="mt-3 flex max-h-40 flex-wrap gap-2 overflow-auto">
                {schools.map((pin) => (
                  <li key={pin.university.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedSlug(pin.university.slug ?? null)}
                      className={cn(
                        "rounded-full px-4 py-2 text-sm",
                        selectedSlug === pin.university.slug
                          ? "bg-brand-coral/20 text-brand-deep"
                          : "bg-white/70 hover:bg-white",
                      )}
                    >
                      {locale === "en" ? pin.university.nameEn : pin.university.nameZh}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function SchoolPanel({
  school,
  locale,
  enterLabel,
  selectedLabel,
  comingSoon,
  pickSchool,
  schools,
  selectedSlug,
  onSelect,
}: {
  school: University | null;
  locale: "zh-TW" | "en";
  enterLabel: string;
  selectedLabel: string;
  comingSoon: string;
  pickSchool: string;
  schools: University[];
  selectedSlug: string | null;
  onSelect: (slug: string | null) => void;
}) {
  if (!school) {
    return (
      <div className="campus-school-panel px-5 py-6 text-sm text-brand-muted">
        <p>{selectedLabel}</p>
        <label className="mt-4 block text-brand-deep" htmlFor="campus-map-school">
          {pickSchool}
        </label>
        <select
          id="campus-map-school"
          className="field-input mt-2"
          value={selectedSlug ?? ""}
          onChange={(event) => onSelect(event.target.value || null)}
        >
          <option value="">{pickSchool}</option>
          {schools.map((item) => (
            <option key={item.id} value={item.slug ?? ""}>
              {locale === "en" ? item.nameEn : item.nameZh}
            </option>
          ))}
        </select>
      </div>
    );
  }
  const name = locale === "en" ? school.nameEn : school.nameZh;
  return (
    <div className="campus-school-panel px-5 py-5">
      <div className="relative mx-auto h-28 w-48">
        <Image
          src="/campus-map-assets/campus/generic-campus.png"
          alt=""
          fill
          className="object-contain"
          sizes="192px"
        />
      </div>
      <p className="mt-3 text-xs tracking-[0.14em] text-brand-teal">{selectedLabel}</p>
      <h3 className="mt-1 font-wenkai text-2xl text-brand-deep">{name}</h3>
      <p className="mt-2 text-sm text-brand-muted">
        {localizePlace(school.city, locale)}
        {school.areaLabelZh
          ? ` · ${locale === "en" ? school.areaLabelEn || school.areaLabelZh : school.areaLabelZh}`
          : ""}
      </p>
      {school.exploreOpen && school.slug ? (
        <Link
          href={`/campus-life/${school.slug}`}
          className="mt-5 inline-flex rounded-full bg-brand-coral px-5 py-3 text-sm text-white"
        >
          {enterLabel}
        </Link>
      ) : (
        <p className="mt-4 text-sm text-brand-muted">{comingSoon}</p>
      )}
    </div>
  );
}

function DecorLayer({ dual }: { dual: boolean }) {
  return (
    <div className="campus-map-decor pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden>
      <div className="campus-decor-sway absolute -left-8 bottom-3 h-16 w-16 opacity-70 md:h-24 md:w-24">
        <Image src="/campus-map-assets/decor/blossom-trees.png" alt="" fill className="object-contain" sizes="96px" />
      </div>
      <div className="campus-decor-float absolute -right-3 top-16 hidden h-14 w-20 opacity-60 md:block">
        <Image src="/campus-map-assets/decor/mountains.png" alt="" fill className="object-contain" sizes="80px" />
      </div>
      {dual ? (
        <>
          <div className="absolute bottom-3 right-3 hidden h-24 w-14 opacity-75 lg:block">
            <Image src="/campus-map-assets/decor/taipei-101.png" alt="" fill className="object-contain" sizes="56px" />
          </div>
          <div className="absolute bottom-3 left-3 hidden h-12 w-24 opacity-70 md:block">
            <Image src="/campus-map-assets/decor/bridge.png" alt="" fill className="object-contain" sizes="96px" />
          </div>
          <div className="campus-decor-float absolute bottom-3 right-20 hidden h-10 w-24 opacity-70 md:block">
            <Image src="/campus-map-assets/decor/metro.png" alt="" fill className="object-contain" sizes="96px" />
          </div>
        </>
      ) : (
        <div className="absolute bottom-3 right-3 hidden h-12 w-24 opacity-65 md:block">
          <Image src="/campus-map-assets/decor/river.png" alt="" fill className="object-contain" sizes="96px" />
        </div>
      )}
    </div>
  );
}
