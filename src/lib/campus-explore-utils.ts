import type { Locale } from "@/lib/i18n/config";
import type { CampusExploreItem } from "@/lib/types";

export function mapsLanguage(locale?: Locale | string | null) {
  return locale === "en" ? "en" : "zh-TW";
}

export function mapsUrl(
  item: Pick<CampusExploreItem, "lat" | "lng" | "address" | "nameZh">,
  locale?: Locale | string | null,
) {
  const hl = mapsLanguage(locale);
  if (item.lat != null && item.lng != null) {
    return `https://www.google.com/maps/search/?api=1&query=${item.lat},${item.lng}&hl=${hl}`;
  }
  if (item.address) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.address)}&hl=${hl}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.nameZh)}&hl=${hl}`;
}

export type MapTarget =
  | { kind: "coords"; lat: number; lng: number }
  | { kind: "query"; query: string };

/** Addresses that describe online / campus-wide services rather than a place. */
const NON_PHYSICAL_ADDRESS = /^線上|線上服務|校園範圍|^線上／/;

export function hasValidCoords(lat: number | null, lng: number | null) {
  return (
    lat != null &&
    lng != null &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    Math.abs(lat) <= 90 &&
    Math.abs(lng) <= 180
  );
}

/**
 * Decide how to show a map for a deal (student pages):
 * 0) admin did not enable the map (show_map) -> no map
 * 1) exact coordinates (admin located) -> pin at lat/lng
 * 2) a real-looking address -> let Google Maps resolve the address text
 * 3) online / campus-wide services -> no map
 */
export function mapTargetFor(
  item: Pick<CampusExploreItem, "showMap" | "lat" | "lng" | "address">,
): MapTarget | null {
  if (!item.showMap) return null;
  return locationTargetFor(item);
}

/** Map target from location data only (ignores the show_map switch). Used for admin preview. */
export function locationTargetFor(
  item: Pick<CampusExploreItem, "lat" | "lng" | "address">,
): MapTarget | null {
  if (hasValidCoords(item.lat ?? null, item.lng ?? null)) {
    return { kind: "coords", lat: item.lat as number, lng: item.lng as number };
  }
  const address = item.address?.trim() ?? "";
  if (!address || NON_PHYSICAL_ADDRESS.test(address)) return null;
  return { kind: "query", query: address };
}

/** Keyless Google Maps embed (no API key required). */
export function mapEmbedSrc(target: MapTarget, locale?: Locale | string | null) {
  const q =
    target.kind === "coords"
      ? `${target.lat},${target.lng}`
      : encodeURIComponent(target.query);
  return `https://www.google.com/maps?q=${q}&z=17&hl=${mapsLanguage(locale)}&output=embed`;
}
