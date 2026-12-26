import type { University } from "@/lib/types";
import { createClient } from "@/lib/supabase/server";

/** Product scope: only Taipei City + New Taipei City schools for now. */
export const DUAL_TAIPEI_REGIONS = ["台北市", "新北市", "臺北市"] as const;

export function isDualTaipeiRegion(regionOrCity: string | null | undefined) {
  const value = (regionOrCity ?? "").trim();
  if (!value) return false;
  if ((DUAL_TAIPEI_REGIONS as readonly string[]).includes(value)) return true;
  return value === "台北" || value === "臺北" || value === "新北";
}

type DbUniversity = {
  id: string;
  name_zh: string;
  name_en: string;
  city: string;
  region: string | null;
  school_type: string | null;
  email_domain: string | null;
  slug: string | null;
  area_label_zh: string | null;
  area_label_en: string | null;
  is_active: boolean;
  explore_open?: boolean | null;
};

function mapUniversity(row: DbUniversity): University {
  return {
    id: row.id,
    nameZh: row.name_zh,
    nameEn: row.name_en || row.name_zh,
    city: row.city || row.region || "",
    region: row.region || row.city || "",
    schoolType: row.school_type || "university",
    emailDomain: row.email_domain || "",
    slug: row.slug || row.id,
    areaLabelZh: row.area_label_zh || "",
    areaLabelEn: row.area_label_en || "",
    exploreOpen: Boolean(row.explore_open),
  };
}

export async function fetchCampusMapUniversities(): Promise<University[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("universities")
      .select(
        "id, name_zh, name_en, city, region, school_type, email_domain, slug, area_label_zh, area_label_en, is_active, explore_open",
      )
      .eq("is_active", true)
      .order("name_zh");
    if (error || !data) return [];
    return data.map((row) => mapUniversity(row as DbUniversity));
  } catch {
    return [];
  }
}

export async function fetchUniversities(filters?: {
  q?: string;
  region?: string;
}): Promise<University[]> {
  try {
    const supabase = await createClient();
    let query = supabase
      .from("universities")
      .select(
        "id, name_zh, name_en, city, region, school_type, email_domain, slug, area_label_zh, area_label_en, is_active, explore_open",
      )
      .eq("is_active", true)
      .in("region", [...DUAL_TAIPEI_REGIONS])
      .order("name_zh");

    if (filters?.region) {
      if (!isDualTaipeiRegion(filters.region)) return [];
      query = query.eq("region", filters.region);
    }

    const { data, error } = await query;
    if (error || !data) return [];

    let list = data
      .map((row) => mapUniversity(row as DbUniversity))
      .filter((u) => isDualTaipeiRegion(u.region || u.city));
    if (filters?.q) {
      const q = filters.q.trim().toLowerCase();
      list = list.filter(
        (u) =>
          u.nameZh.toLowerCase().includes(q) ||
          u.nameEn.toLowerCase().includes(q) ||
          u.city.toLowerCase().includes(q) ||
          (u.region ?? "").toLowerCase().includes(q) ||
          (u.areaLabelZh ?? "").toLowerCase().includes(q),
      );
    }
    return list;
  } catch {
    return [];
  }
}

export async function fetchUniversityBySlug(
  slug: string,
): Promise<University | null> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("universities")
      .select(
        "id, name_zh, name_en, city, region, school_type, email_domain, slug, area_label_zh, area_label_en, is_active, explore_open",
      )
      .eq("slug", slug)
      .eq("is_active", true)
      .in("region", [...DUAL_TAIPEI_REGIONS])
      .maybeSingle();
    if (error || !data) return null;
    const university = mapUniversity(data as DbUniversity);
    if (!isDualTaipeiRegion(university.region || university.city)) return null;
    return university;
  } catch {
    return null;
  }
}

export async function fetchUniversityRegions(): Promise<string[]> {
  const universities = await fetchUniversities();
  return [
    ...new Set(
      universities
        .map((u) => u.region || u.city)
        .filter((value): value is string => Boolean(value)),
    ),
  ].sort((a, b) => a.localeCompare(b, "zh-Hant"));
}
