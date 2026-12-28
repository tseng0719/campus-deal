"use client";

import { useEffect, useId, useState } from "react";
import { inputClass } from "@/components/admin/FormParts";
import { CampusMap } from "@/components/ui/CampusMap";
import { hasValidCoords, locationTargetFor } from "@/lib/campus-explore-utils";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { presentText } from "@/lib/i18n/to-english";

type Suggestion = { placeId: string; description: string };
type Provider = "google" | "osm";

export function AddressAutocomplete({
  defaultAddress = "",
  defaultLat = "",
  defaultLng = "",
  defaultShowMap = false,
  provider = "osm",
}: {
  defaultAddress?: string;
  defaultLat?: string | number | null;
  defaultLng?: string | number | null;
  defaultShowMap?: boolean;
  /** Which backend powers search: Google Places (key set) or keyless OpenStreetMap. */
  provider?: Provider;
}) {
  const { locale } = useLocale();
  const en = locale === "en";
  const listId = useId();
  const [query, setQuery] = useState(defaultAddress);
  const [address, setAddress] = useState(defaultAddress);
  const [lat, setLat] = useState(
    defaultLat === null || defaultLat === undefined ? "" : String(defaultLat),
  );
  const [lng, setLng] = useState(
    defaultLng === null || defaultLng === undefined ? "" : String(defaultLng),
  );
  const [showMap, setShowMap] = useState(defaultShowMap);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  // OpenStreetMap asks for ~1 request/second; Google Places can be snappier.
  const debounceMs = provider === "osm" ? 800 : 280;
  const providerLabel = provider === "google" ? "Google Places" : "OpenStreetMap";

  const latN = lat.trim() === "" ? null : Number(lat);
  const lngN = lng.trim() === "" ? null : Number(lng);
  const located = hasValidCoords(latN, lngN);
  const previewTarget = locationTargetFor({
    lat: latN,
    lng: lngN,
    address,
  });
  const hasPlace = Boolean(previewTarget);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2 || q === address) {
      setSuggestions([]);
      return;
    }
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/places/autocomplete?q=${encodeURIComponent(q)}`,
        );
        const data = (await res.json()) as {
          suggestions?: Suggestion[];
          error?: string;
        };
        if (!res.ok) {
          setStatus(data.error ? presentText(locale, data.error) : locale === "en" ? "Place suggestions are unavailable right now" : "地點建議目前無法使用");
          setSuggestions([]);
          return;
        }
        const list = data.suggestions ?? [];
        setStatus(list.length ? "" : locale === "en" ? "No matching place. Try another keyword, or enter coordinates below." : "找不到符合的地點，請換個關鍵字，或直接在下方輸入座標");
        setSuggestions(list);
      } catch {
        setStatus(locale === "en" ? "Could not load place suggestions" : "地點建議連線失敗");
        setSuggestions([]);
      } finally {
        setLoading(false);
      }
    }, debounceMs);
    return () => window.clearTimeout(timer);
  }, [query, address, debounceMs, locale]);

  async function pickSuggestion(item: Suggestion) {
    setQuery(item.description);
    setSuggestions([]);
    setLoading(true);
    try {
      const res = await fetch(
        `/api/places/details?placeId=${encodeURIComponent(item.placeId)}`,
      );
      const data = (await res.json()) as {
        place?: { address: string; lat: number; lng: number };
        error?: string;
      };
      if (!res.ok || !data.place) {
        setStatus(data.error ? presentText(locale, data.error) : en ? "Could not get coordinates" : "無法取得座標");
        setAddress(item.description);
        return;
      }
      setAddress(data.place.address);
      setQuery(data.place.address);
      setLat(String(data.place.lat));
      setLng(String(data.place.lng));
      setShowMap(true);
      setStatus(en ? "Located. Check that the pin on the map below is correct." : "已定位。請確認下方地圖的標示位置是否正確。");
    } catch {
      setStatus(en ? "Could not get coordinates" : "取得座標失敗");
      setAddress(item.description);
    } finally {
      setLoading(false);
    }
  }

  function clearPlace() {
    setQuery("");
    setAddress("");
    setLat("");
    setLng("");
    setShowMap(false);
    setSuggestions([]);
    setStatus(en ? "Location cleared. Students will not see a map." : "已清除地點，學生端不會顯示地圖。");
  }

  return (
    <div className="space-y-5 md:col-span-2">
      <div className="relative">
        <div className="flex items-end justify-between gap-3">
          <label htmlFor={`${listId}-q`} className="text-sm font-medium text-brand-ink">
            {en ? "Search place" : "搜尋地點"}
            <span className="ml-2 text-xs font-normal text-brand-muted">
              {en ? `Provided by ${providerLabel}` : `由 ${providerLabel} 提供`}
            </span>
          </label>
          {hasPlace ? (
            <button
              type="button"
              onClick={clearPlace}
              className="text-xs text-brand-teal underline underline-offset-4"
            >
              {en ? "Clear location" : "清除地點"}
            </button>
          ) : null}
        </div>
        <input
          id={`${listId}-q`}
          type="search"
          value={query}
          onChange={(e) => {
            const next = e.target.value;
            setQuery(next);
            if (next !== address) {
              setLat("");
              setLng("");
              setShowMap(false);
            }
          }}
          autoComplete="off"
          placeholder={en ? "Enter a place or address, e.g. Fu Jen University" : "輸入地點或地址，例如：輔仁大學 樹德樓"}
          className={inputClass}
          aria-controls={listId}
        />
        <input type="hidden" name="address" value={address || query} />
        {suggestions.length ? (
          <ul
            id={listId}
            className="absolute z-20 mt-1 max-h-56 w-full overflow-auto border border-brand-deep/20 bg-white text-sm "
          >
            {suggestions.map((item) => (
              <li key={item.placeId}>
                <button
                  type="button"
                  className="w-full px-3 py-2.5 text-left hover:bg-brand-mint/40"
                  onClick={() => pickSuggestion(item)}
                >
                  {presentText(locale, item.description)}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        <p className="mt-1.5 min-h-5 text-xs text-brand-muted" aria-live="polite">
          {loading
            ? en ? "Searching…" : "搜尋中…"
            : status || (en ? "Pick a suggestion and coordinates will fill in automatically. Online services with no physical location can leave this blank." : "選一個建議，系統會自動填入座標。線上服務沒有實體地點，可以不填。")}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="font-medium text-brand-ink">{en ? "Latitude" : "緯度"}</span>
          <input
            name="lat"
            inputMode="decimal"
            value={lat}
            onChange={(e) => setLat(e.target.value)}
            placeholder={en ? "e.g. 25.0364" : "例如 25.0364"}
            className={inputClass}
          />
        </label>
        <label className="block text-sm">
          <span className="font-medium text-brand-ink">{en ? "Longitude" : "經度"}</span>
          <input
            name="lng"
            inputMode="decimal"
            value={lng}
            onChange={(e) => setLng(e.target.value)}
            placeholder={en ? "e.g. 121.4318" : "例如 121.4318"}
            className={inputClass}
          />
        </label>
      </div>

      <div className="border border-brand-deep/15 bg-white p-4">
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            name="show_map"
            checked={showMap && hasPlace}
            disabled={!hasPlace}
            onChange={(e) => setShowMap(e.target.checked)}
            className="mt-1 h-5 w-5 shrink-0 accent-[var(--brand-deep)] disabled:opacity-40"
          />
          <span className="text-sm">
            <span className="font-medium text-brand-ink">{en ? "Show map to students" : "在學生端顯示地圖"}</span>
            <span className="mt-0.5 block text-xs text-brand-muted">
              {hasPlace
                ? located
                  ? en ? "The pin uses the coordinates above." : "將以上方座標標示位置。"
                  : en ? "No coordinates yet, so the student map will search Google Maps with the address text." : "尚未填座標，將依地址文字在 Google 地圖搜尋。"
                : en ? "Search a place or enter coordinates to enable the map. Offers without a physical location do not need a map." : "先搜尋地點或填入座標，才能開啟地圖。沒有實體地點的優惠不需要地圖。"}
            </span>
          </span>
        </label>

        {previewTarget ? (
          <div className="mt-4">
            <p className="mb-2 text-xs text-brand-muted">
              {en ? "Preview (location students will see)" : "預覽（學生端看到的位置）"}
            </p>
            <CampusMap target={previewTarget} title={en ? "Location preview" : "定位預覽"} className="h-[260px]" />
          </div>
        ) : null}
      </div>
    </div>
  );
}
