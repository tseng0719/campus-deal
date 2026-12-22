const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY?.trim() ?? "";

export function hasGoogleMapsKey() {
  return Boolean(GOOGLE_MAPS_API_KEY);
}

export type PlaceSuggestion = {
  placeId: string;
  description: string;
};

export type PlaceDetails = {
  address: string;
  lat: number;
  lng: number;
};

type AutocompleteResponse = {
  status: string;
  error_message?: string;
  predictions?: Array<{
    place_id: string;
    description: string;
  }>;
};

type DetailsResponse = {
  status: string;
  error_message?: string;
  result?: {
    formatted_address?: string;
    geometry?: { location?: { lat: number; lng: number } };
  };
};

type GeocodeResponse = {
  status: string;
  error_message?: string;
  results?: Array<{
    formatted_address?: string;
    geometry?: { location?: { lat: number; lng: number } };
  }>;
};

async function googleJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { next: { revalidate: 0 } });
  if (!res.ok) {
    throw new Error(`Google Maps HTTP ${res.status}`);
  }
  return (await res.json()) as T;
}

/** Places Autocomplete limited to Taiwan (雙北 campus scope). */
export async function autocompletePlaces(
  input: string,
): Promise<PlaceSuggestion[]> {
  if (!GOOGLE_MAPS_API_KEY || !input.trim()) return [];
  const params = new URLSearchParams({
    input: input.trim(),
    key: GOOGLE_MAPS_API_KEY,
    language: "zh-TW",
    components: "country:tw",
  });
  const data = await googleJson<AutocompleteResponse>(
    `https://maps.googleapis.com/maps/api/place/autocomplete/json?${params}`,
  );
  if (data.status !== "OK" && data.status !== "ZERO_RESULTS") {
    throw new Error(data.error_message || `Places autocomplete: ${data.status}`);
  }
  return (data.predictions ?? []).map((p) => ({
    placeId: p.place_id,
    description: p.description,
  }));
}

export async function getPlaceDetails(
  placeId: string,
): Promise<PlaceDetails | null> {
  if (!GOOGLE_MAPS_API_KEY || !placeId.trim()) return null;
  const params = new URLSearchParams({
    place_id: placeId.trim(),
    fields: "formatted_address,geometry",
    key: GOOGLE_MAPS_API_KEY,
    language: "zh-TW",
  });
  const data = await googleJson<DetailsResponse>(
    `https://maps.googleapis.com/maps/api/place/details/json?${params}`,
  );
  if (data.status !== "OK") {
    throw new Error(data.error_message || `Place details: ${data.status}`);
  }
  const loc = data.result?.geometry?.location;
  const address = data.result?.formatted_address?.trim();
  if (!loc || !address) return null;
  return { address, lat: loc.lat, lng: loc.lng };
}

/** Fallback when admin typed an address without picking a suggestion. */
export async function geocodeAddress(
  address: string,
): Promise<PlaceDetails | null> {
  if (!GOOGLE_MAPS_API_KEY || !address.trim()) return null;
  const params = new URLSearchParams({
    address: address.trim(),
    key: GOOGLE_MAPS_API_KEY,
    language: "zh-TW",
    region: "tw",
  });
  const data = await googleJson<GeocodeResponse>(
    `https://maps.googleapis.com/maps/api/geocode/json?${params}`,
  );
  if (data.status !== "OK" && data.status !== "ZERO_RESULTS") {
    throw new Error(data.error_message || `Geocode: ${data.status}`);
  }
  const first = data.results?.[0];
  const loc = first?.geometry?.location;
  if (!loc) return null;
  return {
    address: first.formatted_address?.trim() || address.trim(),
    lat: loc.lat,
    lng: loc.lng,
  };
}
