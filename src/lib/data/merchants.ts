import { loadPhoto, loadPhotos } from "@/lib/content-photos";
import type { Merchant } from "@/lib/types";
import { createClient } from "@/lib/supabase/server";

type DbMerchant = {
  id: string;
  slug: string;
  name: string;
  category_id: string | null;
  short_description: string;
  description: string;
  address: string;
  city: string;
  cover_tone: string;
  status: string;
  featured: boolean;
  categories?: { slug: string; name_zh: string } | null;
};

function mapMerchant(row: DbMerchant, offerCount = 0): Merchant {
  const initials = row.name.slice(0, 2);
  return {
    id: row.id,
    slug: row.slug,
    nameZh: row.name,
    nameEn: row.name,
    categoryId: row.category_id ?? "",
    shortDescriptionZh: row.short_description,
    descriptionZh: row.description,
    address: row.address,
    city: row.city,
    coverImage: "",
    logoInitials: initials,
    accent: "#328c84",
    status: row.status as Merchant["status"],
    offerCount,
    tags: row.categories?.name_zh ? [row.categories.name_zh] : [],
  };
}

export async function fetchApprovedMerchants(): Promise<Merchant[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("merchants")
      .select(
        "id, slug, name, category_id, short_description, description, address, city, cover_tone, status, featured, categories(slug, name_zh)",
      )
      .eq("status", "approved")
      .order("featured", { ascending: false })
      .order("name");

    if (error || !data?.length) return [];

    const merchants = data.map((row) => mapMerchant(row as unknown as DbMerchant));
    const ids = merchants.map((m) => m.id);
    const [{ data: offers }, photo] = await Promise.all([
      supabase
        .from("offers")
        .select("merchant_id")
        .eq("status", "published")
        .eq("source_type", "merchant")
        .in("merchant_id", ids),
      loadPhotos(),
    ]);

    const counts = new Map<string, number>();
    for (const offer of offers ?? []) {
      if (!offer.merchant_id) continue;
      counts.set(offer.merchant_id, (counts.get(offer.merchant_id) ?? 0) + 1);
    }

    return merchants.map((m) => ({
      ...m,
      coverImage: photo("merchant", m.id),
      offerCount: counts.get(m.id) ?? 0,
    }));
  } catch {
    return [];
  }
}

export async function fetchMerchantBySlug(
  slug: string,
): Promise<Merchant | null> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("merchants")
      .select(
        "id, slug, name, category_id, short_description, description, address, city, cover_tone, status, featured, categories(slug, name_zh)",
      )
      .eq("slug", slug)
      .eq("status", "approved")
      .maybeSingle();
    if (error || !data) return null;
    const merchant = mapMerchant(data as unknown as DbMerchant);
    return { ...merchant, coverImage: await loadPhoto("merchant", merchant.id) };
  } catch {
    return null;
  }
}
