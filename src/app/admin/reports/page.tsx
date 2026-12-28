import { ReportManager, type ManagedReport } from "@/components/admin/ReportManager";
import { requireSuperAdminPage } from "@/lib/admin-scope";
import { campusDealEnglishName, offerEnglishTitle } from "@/lib/i18n/localize";
import { getRequestLocale } from "@/lib/i18n/server";
import { presentText } from "@/lib/i18n/to-english";
import { createClient } from "@/lib/supabase/server";

export default async function AdminReportsPage() {
  const scope = await requireSuperAdminPage("/admin/reports");
  const locale = await getRequestLocale();
  const schoolId = scope.universityId;
  const supabase = await createClient();
  let campusQuery = supabase
    .from("campus_resource_reports")
    .select(
      schoolId
        ? "id, reason, detail, status, created_at, campus_explore_items!inner(name_zh, name_en, slug, university_id, universities(slug))"
        : "id, reason, detail, status, created_at, campus_explore_items(name_zh, name_en, slug, universities(slug))",
    )
    .order("created_at", { ascending: false })
    .limit(40);
  if (schoolId) {
    campusQuery = campusQuery.eq("campus_explore_items.university_id", schoolId);
  }
  const [{ data: campus }, { data: offers }] = await Promise.all([
    campusQuery,
    schoolId
      ? Promise.resolve({ data: [] })
      : supabase
          .from("reports")
          .select("id, reason, detail, status, created_at, offers(title, title_en, slug)")
          .order("created_at", { ascending: false })
          .limit(40),
  ]);

  const campusRows: ManagedReport[] = (campus ?? []).map((row) => {
    const item = Array.isArray(row.campus_explore_items) ? row.campus_explore_items[0] : row.campus_explore_items;
    const school = item && (Array.isArray(item.universities) ? item.universities[0] : item.universities);
    return {
      id: row.id,
      kind: "campus",
      title: presentText(locale, item?.name_zh || row.reason, campusDealEnglishName(item?.slug, item && "name_en" in item ? String(item.name_en ?? "") : "")),
      reason: presentText(locale, row.reason),
      detail: presentText(locale, row.detail || ""),
      status: presentText(locale, row.status),
      createdAt: row.created_at?.slice(0, 16)?.replace("T", " ") ?? "",
      href: item?.slug ? `/campus-life/${school?.slug || "fju"}/${item.slug}` : "",
    };
  });
  const offerRows: ManagedReport[] = schoolId
    ? []
    : (offers ?? []).map((row) => {
    const offer = Array.isArray(row.offers) ? row.offers[0] : row.offers;
    return {
      id: row.id,
      kind: "offer",
      title: presentText(locale, offer?.title || row.reason, offerEnglishTitle(offer?.slug, offer && "title_en" in offer ? String(offer.title_en ?? "") : "")),
      reason: presentText(locale, row.reason),
      detail: presentText(locale, row.detail || ""),
      status: presentText(locale, row.status),
      createdAt: row.created_at?.slice(0, 16)?.replace("T", " ") ?? "",
      href: offer?.slug ? `/offers/${offer.slug}` : "",
    };
  });

  return <ReportManager reports={[...campusRows, ...offerRows]} />;
}
