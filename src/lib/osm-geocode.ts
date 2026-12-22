/**
 * Keyless place search via OpenStreetMap Nominatim.
 * Used when GOOGLE_MAPS_API_KEY is not configured so admins can still locate coordinates.
 * Usage policy: identify the app, keep volume low (admin-only, debounced).
 */
import type { PlaceDetails, PlaceSuggestion } from "@/lib/google-maps";

const OSM_PREFIX = "osm|";
const USER_AGENT = "CampusDeal/1.0 (student project; admin place search)";

type NominatimRow = {
  lat: string;
  lon: string;
  display_name: string;
  name?: string;
};

function cleanName(row: NominatimRow) {
  return row.display_name
    .replace(/,\s*臺灣$/, "")
    .replace(/,\s*台灣$/, "")
    .replace(/,\s*Taiwan$/i, "")
    .replace(/,\s*\d{3,6}$/, "")
    .trim();
}

async function nominatim(query: string, limit: number): Promise<NominatimRow[]> {
  const params = new URLSearchParams({
    q: query,
    format: "jsonv2",
    limit: String(limit),
    countrycodes: "tw",
    "accept-language": "zh-TW",
    // Bias (not restrict) toward Taipei / New Taipei.
    viewbox: "121.2,25.3,121.8,24.8",
    bounded: "0",
  });
  const res = await fetch(
    `https://nominatim.openstreetmap.org/search?${params}`,
    {
      headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
      next: { revalidate: 0 },
    },
  );
  if (!res.ok) throw new Error(`OpenStreetMap HTTP ${res.status}`);
  return (await res.json()) as NominatimRow[];
}

export function isOsmPlaceId(placeId: string) {
  return placeId.startsWith(OSM_PREFIX);
}

export async function autocompleteOsm(
  input: string,
): Promise<PlaceSuggestion[]> {
  const q = input.trim();
  if (!q) return [];
  let rows = await nominatim(q, 6);
  // Chinese place names often match better without spaces ("輔仁大學 游泳池" -> "輔仁大學游泳池").
  if (!rows.length && /\s/.test(q)) {
    rows = await nominatim(q.replace(/\s+/g, ""), 6);
  }
  return rows
    .filter((row) => Number.isFinite(Number(row.lat)) && Number.isFinite(Number(row.lon)))
    .map((row) => {
      const name = cleanName(row);
      return {
        // Encode coordinates in the id so details need no second upstream call.
        placeId: `${OSM_PREFIX}${row.lat}|${row.lon}|${name}`,
        description: name,
      };
    });
}

export function osmDetailsFromId(placeId: string): PlaceDetails | null {
  if (!isOsmPlaceId(placeId)) return null;
  const [lat, lng, ...rest] = placeId.slice(OSM_PREFIX.length).split("|");
  const latN = Number(lat);
  const lngN = Number(lng);
  if (!Number.isFinite(latN) || !Number.isFinite(lngN)) return null;
  const address = rest.join("|").trim();
  if (!address) return null;
  return { address, lat: latN, lng: lngN };
}

export async function geocodeOsm(address: string): Promise<PlaceDetails | null> {
  const q = address.trim();
  if (!q) return null;
  const rows = await nominatim(q, 1);
  const first = rows[0];
  if (!first) return null;
  const lat = Number(first.lat);
  const lng = Number(first.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  return { address: q, lat, lng };
}
