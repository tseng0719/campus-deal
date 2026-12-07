import { getCategory } from "@/data/mock";
import type { Brand, Offer, OfferSourceType, RedemptionType } from "@/lib/types";
import { createClient } from "@/lib/supabase/server";

type DbOffer = {
  id: string;
  merchant_id: string | null;
  brand_id: string | null;
  category_id: string | null;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  discount_label: string;
  terms: string[] | null;
  original_price: number | null;
  deal_price: number | null;
  starts_at: string;
  ends_at: string | null;
  stock_total: number;
  claim_count: number;
  status: string;
  is_popular: boolean;
  is_featured: boolean;
  cover_tone: string;
  source_type: OfferSourceType;
  source_url: string;
  provider_name?: string | null;
  contribution_origin?: string | null;
  redemption_type: RedemptionType;
  eligibility: string;
  how_to_use: string;
  region_note: string;
  official_promo_code: string | null;
  last_verified_at: string | null;
  external_click_count: number;
  brands?: { name_zh: string; slug: string; kind: string } | null;
  merchants?: { name: string; slug: string } | null;
  categories?: { slug: string; name_zh: string } | null;
};

export type OfferFilters = {
  category?: string;
  source?: string;
  redemption?: string;
  q?: string;
  university?: string;
  region?: string;
  channel?: string;
  includeExpired?: boolean;
};

function mapDbOffer(row: DbOffer, universityIds: string[] = []): Offer {
  const ends = row.ends_at;
  const daysLeft = ends
    ? (new Date(ends).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    : null;

  return {
    id: row.id,
    slug: row.slug,
    merchantId: row.merchant_id,
    brandId: row.brand_id,
    brandNameZh:
      row.provider_name ||
      row.brands?.name_zh ||
      row.merchants?.name ||
      (row.contribution_origin === "student" ? "學生投稿" : "未知品牌"),
    contributionOrigin: row.contribution_origin || "",
    providerName: row.provider_name || "",
    categoryId: row.category_id ?? "",
    categoryNameZh: row.categories?.name_zh,
    categorySlug: row.categories?.slug,
    titleZh: row.title,
    titleEn: row.title,
    summaryZh: row.subtitle || row.description.slice(0, 80),
    descriptionZh: row.description,
    discountLabel: row.discount_label,
    originalPrice: row.original_price ?? undefined,
    dealPrice: row.deal_price ?? undefined,
    coverTone: (row.cover_tone as Offer["coverTone"]) || "cream",
    featuredLayout: row.is_featured
      ? "featured"
      : row.source_type === "admin_curated"
        ? "magazine"
        : "compact",
    startsAt: row.starts_at.slice(0, 10),
    endsAt: ends ? ends.slice(0, 10) : null,
    claimLimit: row.stock_total,
    claimedCount: row.claim_count,
    universityIds,
    status: row.status as Offer["status"],
    termsZh: row.terms ?? [],
    isPopular: row.is_popular,
    isNew: false,
    isExpiringSoon: daysLeft !== null && daysLeft <= 20 && daysLeft >= 0,
    sourceType: row.source_type,
    sourceUrl: row.source_url,
    redemptionType: row.redemption_type,
    eligibilityZh: row.eligibility,
    howToUseZh: row.how_to_use,
    regionNoteZh: row.region_note,
    officialPromoCode: row.official_promo_code,
    lastVerifiedAt: row.last_verified_at
      ? row.last_verified_at.slice(0, 10)
      : null,
    externalClickCount: row.external_click_count,
  };
}

function isExpired(offer: Offer) {
  if (!offer.endsAt) return false;
  return new Date(offer.endsAt).getTime() < Date.now() - 24 * 60 * 60 * 1000;
}

function matchesChannel(offer: Offer, channel?: string) {
  if (!channel) return true;
  const onlineTypes: RedemptionType[] = [
    "external_link",
    "official_code",
    "howto",
  ];
  const offlineTypes: RedemptionType[] = [
    "show_student_id",
    "platform_coupon",
  ];
  if (channel === "online") return onlineTypes.includes(offer.redemptionType);
  if (channel === "offline") return offlineTypes.includes(offer.redemptionType);
  return true;
}

function applyFilters(list: Offer[], filters?: OfferFilters) {
  let result = [...list];
  if (!filters?.includeExpired) {
    result = result.filter((o) => !isExpired(o));
  }
  if (filters?.category) {
    result = result.filter((o) => o.categorySlug === filters.category);
  }
  if (filters?.source) {
    result = result.filter((o) => o.sourceType === filters.source);
  }
  if (filters?.redemption) {
    result = result.filter((o) => o.redemptionType === filters.redemption);
  }
  if (filters?.channel) {
    result = result.filter((o) => matchesChannel(o, filters.channel));
  }
  if (filters?.region) {
    const region = filters.region.toLowerCase();
    result = result.filter((o) =>
      (o.regionNoteZh ?? "").toLowerCase().includes(region),
    );
  }
  if (filters?.university) {
    result = result.filter(
      (o) =>
        o.universityIds.includes(filters.university!) ||
        o.universityIds.length === 0,
    );
  }
  if (filters?.q) {
    const q = filters.q.toLowerCase();
    result = result.filter(
      (o) =>
        o.titleZh.toLowerCase().includes(q) ||
        o.summaryZh.toLowerCase().includes(q) ||
        (o.brandNameZh ?? "").toLowerCase().includes(q),
    );
  }
  return result;
}

export async function fetchPublishedOffers(
  filters?: OfferFilters,
): Promise<Offer[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("offers")
      .select(
        "*, brands(name_zh, slug, kind), merchants(name, slug), categories(slug, name_zh)",
      )
      .eq("status", "published")
      .order("last_verified_at", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false });

    if (error) return [];
    if (!data?.length) return [];

    const offerIds = data.map((row) => row.id);
    const { data: links } = await supabase
      .from("offer_universities")
      .select("offer_id, university_id")
      .in("offer_id", offerIds);

    const universityMap = new Map<string, string[]>();
    for (const link of links ?? []) {
      const current = universityMap.get(link.offer_id) ?? [];
      current.push(link.university_id);
      universityMap.set(link.offer_id, current);
    }

    const list = data.map((row) =>
      mapDbOffer(
        row as unknown as DbOffer,
        universityMap.get(row.id) ?? [],
      ),
    );
    return applyFilters(list, filters);
  } catch {
    return [];
  }
}

export async function fetchOfferBySlug(slug: string): Promise<Offer | null> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("offers")
      .select("*, brands(name_zh, slug, kind), merchants(name, slug), categories(slug, name_zh)")
      .eq("slug", slug)
      .eq("status", "published")
      .maybeSingle();

    if (error || !data) return null;

    const { data: links } = await supabase
      .from("offer_universities")
      .select("university_id")
      .eq("offer_id", data.id);

    return mapDbOffer(
      data as unknown as DbOffer,
      (links ?? []).map((l) => l.university_id),
    );
  } catch {
    return null;
  }
}

export async function fetchBrands(): Promise<Brand[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("brands")
      .select("*")
      .eq("is_published", true)
      .order("name_zh");
    if (error || !data?.length) return [];
    return data.map((b) => ({
      id: b.id,
      slug: b.slug,
      nameZh: b.name_zh,
      nameEn: b.name_en,
      kind: b.kind,
      merchantId: b.merchant_id,
      websiteUrl: b.website_url,
      shortDescriptionZh: b.short_description,
      coverTone: b.cover_tone,
    }));
  } catch {
    return [];
  }
}

export function resolveOfferBrandName(offer: Offer) {
  return offer.brandNameZh || "品牌資訊";
}

export function resolveOfferCategoryName(offer: Offer) {
  return offer.categoryNameZh || getCategory(offer.categoryId)?.nameZh || "未分類";
}
