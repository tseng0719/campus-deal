import { createClient } from "@/lib/supabase/server";
import type {
  CampusExploreArea,
  CampusExploreCategory,
  CampusExploreItem,
  CampusExploreOfficialLink,
  CampusExploreSubcategory,
  CampusResourceStatus,
  CampusSourceKind,
} from "@/lib/types";

type DbCategory = {
  id: string;
  slug: string;
  name_zh: string;
  name_en: string;
  sort_order: number;
};

type DbArea = {
  id: string;
  university_id: string;
  slug: string;
  name_zh: string;
  name_en: string;
  sort_order: number;
};

type DbItem = {
  id: string;
  university_id: string;
  category_id: string;
  area_id: string | null;
  slug: string;
  name_zh: string;
  name_en: string;
  summary_zh: string;
  description_zh: string;
  description_en?: string | null;
  address: string;
  lat: number | null;
  lng: number | null;
  show_map?: boolean | null;
  source_url: string;
  verified_at: string | null;
  open_hours: string;
  price_range: string;
  cover_image_url: string;
  image_credit: string;
  gallery_urls?: string[] | null;
  official_links?: CampusExploreOfficialLink[] | null;
  brand_name_zh?: string | null;
  discount_label?: string | null;
  discount_label_en?: string | null;
  eligibility_zh?: string | null;
  eligibility_en?: string | null;
  how_to_use_zh?: string | null;
  how_to_use_en?: string | null;
  conditions_zh?: string | null;
  conditions_en?: string | null;
  summary_en?: string | null;
  period_note_zh?: string | null;
  deal_kind?: "public_info" | "partner" | null;
  source_kind?: CampusSourceKind | null;
  resource_status?: CampusResourceStatus | null;
  search_text?: string | null;
  status: "draft" | "published" | "archived";
  campus_explore_categories?: { slug: string; name_zh: string } | null;
  campus_explore_subcategories?: {
    slug: string;
    name_zh: string;
    name_en: string;
  } | null;
  campus_explore_areas?: { slug: string; name_zh: string } | null;
};

function mapOfficialLinks(
  value: CampusExploreOfficialLink[] | null | undefined,
): CampusExploreOfficialLink[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((link) => ({
      label: String(link?.label ?? "").trim(),
      url: String(link?.url ?? "").trim(),
    }))
    .filter((link) => link.label && link.url);
}

function mapCategory(row: DbCategory): CampusExploreCategory {
  return {
    id: row.id,
    slug: row.slug,
    nameZh: row.name_zh,
    nameEn: row.name_en,
    sortOrder: row.sort_order,
  };
}

function mapArea(row: DbArea): CampusExploreArea {
  return {
    id: row.id,
    universityId: row.university_id,
    slug: row.slug,
    nameZh: row.name_zh,
    nameEn: row.name_en,
    sortOrder: row.sort_order,
  };
}

function mapItem(row: DbItem): CampusExploreItem {
  return {
    id: row.id,
    universityId: row.university_id,
    categoryId: row.category_id,
    areaId: row.area_id,
    slug: row.slug,
    nameZh: row.name_zh,
    nameEn: row.name_en,
    summaryZh: row.summary_zh,
    descriptionZh: row.description_zh,
    descriptionEn: row.description_en ?? "",
    address: row.address,
    lat: row.lat,
    lng: row.lng,
    showMap: Boolean(row.show_map),
    sourceUrl: row.source_url,
    verifiedAt: row.verified_at,
    openHours: row.open_hours,
    priceRange: row.price_range,
    coverImageUrl: row.cover_image_url,
    imageCredit: row.image_credit,
    galleryUrls: Array.isArray(row.gallery_urls)
      ? row.gallery_urls.filter(Boolean)
      : [],
    officialLinks: mapOfficialLinks(row.official_links),
    brandNameZh: row.brand_name_zh ?? "",
    discountLabel: row.discount_label || row.price_range || "",
    discountLabelEn: row.discount_label_en ?? "",
    eligibilityZh: row.eligibility_zh ?? "",
    eligibilityEn: row.eligibility_en ?? "",
    howToUseZh: row.how_to_use_zh ?? "",
    howToUseEn: row.how_to_use_en ?? "",
    conditionsZh: row.conditions_zh ?? "",
    conditionsEn: row.conditions_en ?? "",
    summaryEn: row.summary_en ?? "",
    periodNoteZh: row.period_note_zh ?? "",
    dealKind: row.deal_kind === "partner" ? "partner" : "public_info",
    sourceKind:
      row.source_kind === "student_submission" || row.source_kind === "admin_curated"
        ? row.source_kind
        : "official_library",
    resourceStatus:
      row.resource_status === "limited" ||
      row.resource_status === "expired" ||
      row.resource_status === "unverified"
        ? row.resource_status
        : "active",
    searchText: row.search_text ?? "",
    status: row.status,
    categorySlug: row.campus_explore_categories?.slug,
    categoryNameZh: row.campus_explore_categories?.name_zh,
    subcategorySlug: row.campus_explore_subcategories?.slug,
    subcategoryNameZh: row.campus_explore_subcategories?.name_zh,
    subcategoryNameEn: row.campus_explore_subcategories?.name_en,
    areaSlug: row.campus_explore_areas?.slug,
    areaNameZh: row.campus_explore_areas?.name_zh,
  };
}

export async function fetchExploreCategories(): Promise<CampusExploreCategory[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("campus_explore_categories")
      .select("*")
      .order("sort_order");
    if (error || !data) return [];
    return data.map((row) => mapCategory(row as DbCategory));
  } catch {
    return [];
  }
}

export async function fetchExploreAreas(
  universityId: string,
): Promise<CampusExploreArea[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("campus_explore_areas")
      .select("*")
      .eq("university_id", universityId)
      .order("sort_order");
    if (error || !data) return [];
    return data.map((row) => mapArea(row as DbArea));
  } catch {
    return [];
  }
}

export async function fetchPublishedExploreItems(filters: {
  universityId: string;
  category?: string;
  area?: string;
}): Promise<CampusExploreItem[]> {
  try {
    const supabase = await createClient();
    const query = supabase
      .from("campus_explore_items")
      .select(
        "*, campus_explore_categories(slug, name_zh), campus_explore_subcategories(slug, name_zh, name_en), campus_explore_areas(slug, name_zh)",
      )
      .eq("university_id", filters.universityId)
      .eq("status", "published")
      .order("updated_at", { ascending: false });

    const { data, error } = await query;
    if (error || !data) return [];

    let list = data.map((row) => mapItem(row as unknown as DbItem));
    if (filters.category) {
      list = list.filter((item) => item.categorySlug === filters.category);
    }
    if (filters.area) {
      list = list.filter((item) => item.areaSlug === filters.area);
    }
    return list;
  } catch {
    return [];
  }
}

export async function fetchAdminExploreItems(): Promise<CampusExploreItem[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("campus_explore_items")
      .select(
        "*, campus_explore_categories(slug, name_zh), campus_explore_subcategories(slug, name_zh, name_en), campus_explore_areas(slug, name_zh)",
      )
      .order("updated_at", { ascending: false });
    if (error || !data) return [];
    return data.map((row) => mapItem(row as unknown as DbItem));
  } catch {
    return [];
  }
}

export type CampusSearchHit = {
  item: CampusExploreItem;
  universitySlug: string;
  universityNameZh: string;
  universityNameEn: string;
};

/** Cross-school search over published campus info (dual-Taipei schools only). */
export async function searchPublishedExploreItems(
  query: string,
  limit = 40,
): Promise<CampusSearchHit[]> {
  // Strip characters that break PostgREST or() filters / LIKE wildcards.
  const q = query.replace(/[,()%*_\\]/g, " ").replace(/\s+/g, " ").trim();
  if (q.length < 1) return [];
  try {
    const supabase = await createClient();
    const pattern = `%${q}%`;
    const { data, error } = await supabase
      .from("campus_explore_items")
      .select(
        "*, campus_explore_categories(slug, name_zh), campus_explore_subcategories(slug, name_zh, name_en), campus_explore_areas(slug, name_zh), universities!inner(slug, name_zh, name_en, region, is_active, explore_open)",
      )
      .eq("status", "published")
      .eq("universities.is_active", true)
      .eq("universities.explore_open", true)
      .in("universities.region", ["台北市", "新北市", "臺北市"])
      .or(
        [
          `name_zh.ilike.${pattern}`,
          `name_en.ilike.${pattern}`,
          `brand_name_zh.ilike.${pattern}`,
          `summary_zh.ilike.${pattern}`,
          `search_text.ilike.${pattern}`,
        ].join(","),
      )
      .order("updated_at", { ascending: false })
      .limit(limit);
    if (error || !data) return [];
    return data.map((row) => {
      const uni = (row as unknown as {
        universities: { slug: string; name_zh: string; name_en: string };
      }).universities;
      return {
        item: mapItem(row as unknown as DbItem),
        universitySlug: uni.slug,
        universityNameZh: uni.name_zh,
        universityNameEn: uni.name_en || uni.name_zh,
      };
    });
  } catch {
    return [];
  }
}

export async function fetchPublishedExploreItem(filters: {
  universityId: string;
  dealSlug: string;
}): Promise<CampusExploreItem | null> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("campus_explore_items")
      .select(
        "*, campus_explore_categories(slug, name_zh), campus_explore_subcategories(slug, name_zh, name_en), campus_explore_areas(slug, name_zh)",
      )
      .eq("university_id", filters.universityId)
      .eq("slug", filters.dealSlug)
      .eq("status", "published")
      .maybeSingle();
    if (error || !data) return null;
    return mapItem(data as unknown as DbItem);
  } catch {
    return null;
  }
}

export async function fetchExploreSubcategories(
  categorySlug?: string,
): Promise<CampusExploreSubcategory[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("campus_explore_subcategories")
      .select("*, campus_explore_categories(slug)")
      .order("sort_order");
    if (error || !data) return [];
    return data
      .map((row) => {
        const parent = row.campus_explore_categories as { slug?: string } | null;
        return {
          id: row.id as string,
          categoryId: row.category_id as string,
          slug: row.slug as string,
          nameZh: row.name_zh as string,
          nameEn: row.name_en as string,
          sortOrder: row.sort_order as number,
          categorySlug: parent?.slug,
        };
      })
      .filter((row) => !categorySlug || row.categorySlug === categorySlug);
  } catch {
    return [];
  }
}

export { mapsUrl } from "@/lib/campus-explore-utils";
