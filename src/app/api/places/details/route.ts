import { NextRequest } from "next/server";
import { getPlaceDetails, hasGoogleMapsKey } from "@/lib/google-maps";
import { isOsmPlaceId, osmDetailsFromId } from "@/lib/osm-geocode";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const placeId = request.nextUrl.searchParams.get("placeId")?.trim() ?? "";
  if (!placeId) {
    return Response.json({ error: "placeId required" }, { status: 400 });
  }

  try {
    if (isOsmPlaceId(placeId)) {
      const place = osmDetailsFromId(placeId);
      if (!place) {
        return Response.json({ error: "Place not found" }, { status: 404 });
      }
      return Response.json({ place });
    }

    if (!hasGoogleMapsKey()) {
      return Response.json(
        { error: "GOOGLE_MAPS_API_KEY is not configured" },
        { status: 503 },
      );
    }
    const place = await getPlaceDetails(placeId);
    if (!place) {
      return Response.json({ error: "Place not found" }, { status: 404 });
    }
    return Response.json({ place });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Details failed" },
      { status: 502 },
    );
  }
}
