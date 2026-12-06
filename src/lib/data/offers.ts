import {
  brands as mockBrands,
  categories as mockCategories,
  getCategory,
  getMerchant,
  getOffer as getMockOffer,
  offers as mockOffers,
} from "@/data/mock";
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

function mapDbOffer(row: DbOffer): Offer {
  const ends = row.ends_at;
  const daysLeft = ends
    ? (new Date(ends).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    : null;

  return {
    id: row.id,
    slug: row.slug,
    merchantId: row.merchant_id,
    brandId: row.brand_id,
    brandNameZh: row.brands?.name_zh ?? row.merchants?.name ?? "未知品牌",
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
    universityIds: [],
    status: row.status as Offer["status"],
    termsZh: row.terms ?? [],
    isPopular: row.is_popular,
    isNew: false,
    isExpiringSoon: daysLeft !== null && daysLeft <= 20,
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

export async function fetchPublishedOffers(filters?: {
  category?: string;
  source?: string;
  redemption?: string;
  q?: string;
}): Promise<Offer[]> {
  try {
    const supabase = await createClient();
    let query = supabase
      .from("offers")
      .select(
        "*, brands(name_zh, slug, kind), merchants(name, slug), categories(slug, name_zh)",
      )
      .eq("status", "published")
      .order("last_verified_at", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false });

    const { data, error } = await query;
    if (error || !data?.length) {
      return filterMock(mockOffers, filters);
    }

    let list = data.map((row) => mapDbOffer(row as unknown as DbOffer));

    if (filters?.category) {
      list = list.filter((o) => o.categorySlug === filters.category);
    }
    if (filters?.source) {
      list = list.filter((o) => o.sourceType === filters.source);
    }
    if (filters?.redemption) {
      list = list.filter((o) => o.redemptionType === filters.redemption);
    }
    if (filters?.q) {
      const q = filters.q.toLowerCase();
      list = list.filter(
        (o) =>
          o.titleZh.toLowerCase().includes(q) ||
          o.summaryZh.toLowerCase().includes(q) ||
          (o.brandNameZh ?? "").toLowerCase().includes(q),
      );
    }
    return list;
  } catch {
    return filterMock(mockOffers, filters);
  }
}

function filterMock(
  list: Offer[],
  filters?: {
    category?: string;
    source?: string;
    redemption?: string;
    q?: string;
  },
) {
  let result = [...list];
  if (filters?.category) {
    const cat = mockCategories.find((c) => c.slug === filters.category);
    if (cat) result = result.filter((o) => o.categoryId === cat.id);
  }
  if (filters?.source) {
    result = result.filter((o) => o.sourceType === filters.source);
  }
  if (filters?.redemption) {
    result = result.filter((o) => o.redemptionType === filters.redemption);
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

export async function fetchOfferBySlug(slug: string): Promise<Offer | null> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("offers")
      .select("*, brands(name_zh, slug, kind), merchants(name, slug)")
      .eq("slug", slug)
      .maybeSingle();

    if (error || !data) return getMockOffer(slug) ?? null;
    return mapDbOffer(data as unknown as DbOffer);
  } catch {
    return getMockOffer(slug) ?? null;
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
    if (error || !data?.length) return mockBrands;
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
    return mockBrands;
  }
}

export function resolveOfferBrandName(offer: Offer) {
  if (offer.brandNameZh) return offer.brandNameZh;
  if (offer.brandId) {
    const brand = mockBrands.find((b) => b.id === offer.brandId);
    if (brand) return brand.nameZh;
  }
  if (offer.merchantId) {
    return getMerchant(offer.merchantId)?.nameZh ?? "合作商家";
  }
  return "品牌資訊";
}

export function resolveOfferCategoryName(offer: Offer) {
  return getCategory(offer.categoryId)?.nameZh ?? "未分類";
}
