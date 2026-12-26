"use client";

import { useCallback, useEffect, useState } from "react";
import { getCampusCoord } from "@/lib/campus-coords";
import { useLocale } from "@/lib/i18n/LocaleProvider";

type WeatherCurrent = {
  temperature_2m: number;
  relative_humidity_2m: number;
  apparent_temperature: number;
  wind_speed_10m: number;
  time: string;
};

type WeatherPayload = {
  current: WeatherCurrent;
  fetchedAt: number;
};

const REFRESH_MS = 15 * 60 * 1000;
const cache = new Map<string, WeatherPayload>();

const copy = {
  "zh-TW": {
    title: "校園即時天氣",
    loading: "取得即時天氣…",
    error: "天氣服務暫時無法使用。",
    retry: "重試",
    temp: "氣溫",
    feels: "體感",
    humidity: "濕度",
    wind: "風速",
    source: "Open-Meteo",
    sourceTime: "資料時間",
    fetched: "本次取得",
    refreshNote: "約每 15 分鐘重新整理",
  },
  en: {
    title: "Campus weather",
    loading: "Fetching live weather…",
    error: "Weather service unavailable.",
    retry: "Retry",
    temp: "Temp",
    feels: "Feels",
    humidity: "Humidity",
    wind: "Wind",
    source: "Open-Meteo",
    sourceTime: "Source time",
    fetched: "Fetched",
    refreshNote: "Refreshes about every 15 minutes",
  },
} as const;

function formatClock(isoOrMs: string | number, locale: "zh-TW" | "en") {
  const date =
    typeof isoOrMs === "number" ? new Date(isoOrMs) : new Date(isoOrMs);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString(locale === "en" ? "en-US" : "zh-TW", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

async function fetchWeather(lat: number, lng: number): Promise<WeatherCurrent> {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m` +
    `&timezone=Asia%2FTaipei`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = (await res.json()) as { current?: WeatherCurrent };
  if (!data.current || typeof data.current.temperature_2m !== "number") {
    throw new Error("Invalid weather payload");
  }
  return data.current;
}

export function CampusWeather({ universitySlug }: { universitySlug: string }) {
  const { locale } = useLocale();
  const t = copy[locale];
  const coord = getCampusCoord(universitySlug);
  const [data, setData] = useState<WeatherPayload | null>(
    () => cache.get(universitySlug) ?? null,
  );
  const [loading, setLoading] = useState(!cache.get(universitySlug));
  const [error, setError] = useState("");

  const load = useCallback(
    async (force = false) => {
      const cached = cache.get(universitySlug);
      if (
        !force &&
        cached &&
        Date.now() - cached.fetchedAt < REFRESH_MS
      ) {
        setData(cached);
        setLoading(false);
        setError("");
        return;
      }
      setLoading(true);
      setError("");
      try {
        const current = await fetchWeather(coord.lat, coord.lng);
        const payload: WeatherPayload = {
          current,
          fetchedAt: Date.now(),
        };
        cache.set(universitySlug, payload);
        setData(payload);
      } catch {
        setError(t.error);
        setData(null);
      } finally {
        setLoading(false);
      }
    },
    [coord.lat, coord.lng, t.error, universitySlug],
  );

  useEffect(() => {
    void load(false);
    const timer = window.setInterval(() => {
      void load(true);
    }, REFRESH_MS);
    return () => window.clearInterval(timer);
  }, [load]);

  const place = locale === "en" ? coord.labelEn : coord.labelZh;

  return (
    <aside
      className="mt-4 overflow-hidden rounded-[1.75rem] bg-brand-surface md:mt-0"
      aria-live="polite"
    >
      <div className="flex items-baseline justify-between gap-2 bg-brand-mint/30 px-3 py-2 text-brand-deep">
        <p className="text-xs font-semibold tracking-[0.14em] uppercase">
          {t.title}
        </p>
        <p className="text-[11px] text-brand-muted">{place}</p>
      </div>
      <div className="px-3 py-3">

      {loading ? (
        <p className="text-sm text-brand-muted">{t.loading}</p>
      ) : null}

      {!loading && error ? (
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-sm text-brand-ink">{error}</p>
          <button
            type="button"
            onClick={() => void load(true)}
            className="bg-brand-butter/60 px-3 py-1 text-sm text-brand-deep"
          >
            {t.retry}
          </button>
        </div>
      ) : null}

      {!loading && !error && data ? (
        <>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <Metric
              label={t.temp}
              value={`${data.current.temperature_2m.toFixed(1)}°C`}
            />
            <Metric
              label={t.feels}
              value={`${data.current.apparent_temperature.toFixed(1)}°C`}
            />
            <Metric
              label={t.humidity}
              value={`${data.current.relative_humidity_2m}%`}
            />
            <Metric
              label={t.wind}
              value={`${data.current.wind_speed_10m.toFixed(1)} km/h`}
            />
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <p className="text-[11px] leading-5 text-brand-muted">
              {t.source} · {t.sourceTime}{" "}
              {formatClock(data.current.time, locale)} · {t.fetched}{" "}
              {formatClock(data.fetchedAt, locale)} · {t.refreshNote}
            </p>
            <button
              type="button"
              onClick={() => void load(true)}
              className="bg-brand-butter/60 px-2 py-0.5 text-[11px] text-brand-deep"
            >
              {locale === "en" ? "Refresh" : "重新整理"}
            </button>
          </div>
        </>
      ) : null}
      </div>
    </aside>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-brand-mint/50 px-2 py-1.5">
      <p className="text-[11px] text-brand-muted">{label}</p>
      <p className="font-wenkai text-lg text-brand-deep">{value}</p>
    </div>
  );
}
