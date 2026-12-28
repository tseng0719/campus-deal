import { FavoritesBoard, type FavoriteCard } from "@/components/student/FavoritesBoard";
import { offerEnglishDiscount, offerEnglishTitle } from "@/lib/i18n/localize";
import { getRequestLocale } from "@/lib/i18n/server";
import { presentText } from "@/lib/i18n/to-english";
import { daysLeft, hasPassed } from "@/lib/student-format";
import { createClient } from "@/lib/supabase/server";

export default async function StudentFavoritesPage() {
  const locale = await getRequestLocale();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return <FavoritesBoard items={[]} />;

  const [{ data: campus }, { data: offers }] = await Promise.all([
    supabase
      .from("campus_resource_favorites")
      .select(
        "item_id, campus_explore_items(slug, name_zh, name_en, resource_status, universities(name_zh, name_en, slug), campus_explore_categories(name_zh, name_en))",
      )
      .eq("user_id", user.id),
    supabase
      .from("favorites")
      .select(
        "offer_id, offers(slug, title, title_en, status, ends_at, provider_name, discount_label, discount_label_en, categories(name_zh, name_en))",
      )
      .eq("user_id", user.id),
  ]);

  const campusItems: FavoriteCard[] = (campus ?? []).flatMap((favorite) => {
    const raw = favorite.campus_explore_items as
      | {
          slug?: string;
          name_zh?: string;
          name_en?: string;
          resource_status?: string;
          universities?: { name_zh?: string; name_en?: string; slug?: string } | { name_zh?: string; name_en?: string; slug?: string }[] | null;
          campus_explore_categories?: { name_zh?: string; name_en?: string } | { name_zh?: string; name_en?: string }[] | null;
        }
      | null;
    if (!raw?.slug) return [];
    const school = Array.isArray(raw.universities) ? raw.universities[0] : raw.universities;
    const category = Array.isArray(raw.campus_explore_categories)
      ? raw.campus_explore_categories[0]
      : raw.campus_explore_categories;
    return [
      {
        kind: "campus" as const,
        id: favorite.item_id as string,
        href: `/campus-life/${school?.slug || "fju"}/${raw.slug}`,
        name: raw.name_zh || "",
        nameEn: raw.name_en || "",
        category: category?.name_zh || "",
        categoryEn: category?.name_en || "",
        school: school?.name_zh || "",
        schoolEn: school?.name_en || "",
        expired: raw.resource_status === "expired",
      },
    ];
  });

  const offerItems: FavoriteCard[] = (offers ?? []).flatMap((favorite) => {
    const raw = favorite.offers as
      | {
          slug?: string;
          title?: string;
          title_en?: string;
          status?: string;
          ends_at?: string | null;
          provider_name?: string;
          discount_label?: string;
          discount_label_en?: string;
          categories?: { name_zh?: string; name_en?: string } | { name_zh?: string; name_en?: string }[] | null;
        }
      | null;
    if (!raw?.slug) return [];
    const category = Array.isArray(raw.categories) ? raw.categories[0] : raw.categories;
    const ended = hasPassed(raw.ends_at);
    const left = daysLeft(raw.ends_at);
    return [
      {
        kind: "offer" as const,
        id: favorite.offer_id as string,
        href: `/offers/${raw.slug}`,
        name: raw.title || "",
        nameEn: offerEnglishTitle(raw.slug, raw.title_en),
        category: category?.name_zh || "",
        categoryEn: category?.name_en || "",
        school: "",
        schoolEn: "",
        expired: raw.status === "expired" || raw.status === "archived" || ended,
        expiringSoon: !ended && left !== null && left <= 7,
        discount: presentText(locale, raw.discount_label || "", offerEnglishDiscount(raw.slug, raw.discount_label_en)),
      },
    ];
  });

  return <FavoritesBoard items={[...offerItems, ...campusItems]} />;
}
