import { NextRequest } from "next/server";
import { autocompletePlaces, hasGoogleMapsKey } from "@/lib/google-maps";
import { autocompleteOsm } from "@/lib/osm-geocode";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const q = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  if (q.length < 2) {
    return Response.json({ suggestions: [] });
  }

  try {
    // Google Places when a key exists; otherwise keyless OpenStreetMap search.
    const provider = hasGoogleMapsKey() ? "google" : "osm";
    const suggestions =
      provider === "google" ? await autocompletePlaces(q) : await autocompleteOsm(q);
    return Response.json({ suggestions, provider });
  } catch (error) {
    return Response.json(
      {
        error: error instanceof Error ? error.message : "Autocomplete failed",
        suggestions: [],
      },
      { status: 502 },
    );
  }
}
