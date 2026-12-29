import type { Locale } from "@/lib/i18n/config";
import { locationTargetFor, mapsLanguage, type MapTarget } from "@/lib/campus-explore-utils";

const ONLINE = /線上|網路|online/i;

export function merchantMapTarget(address: string | null | undefined, city?: string | null): MapTarget | null {
  const text = address?.trim() ?? "";
  if (!text || ONLINE.test(text)) return null;
  const area = city?.trim() ?? "";
  const needsArea = /[市縣]$/.test(area) && !/[市縣]/.test(text);
  return locationTargetFor({ lat: null, lng: null, address: needsArea ? `${area}${text}` : text });
}

export function merchantMapsUrl(target: MapTarget, locale?: Locale | string | null) {
  const query = target.kind === "coords" ? `${target.lat},${target.lng}` : target.query;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}&hl=${mapsLanguage(locale)}`;
}
