import { MyReports } from "@/components/student/MyReports";
import { offerEnglishTitle } from "@/lib/i18n/localize";
import { formatStudentTime } from "@/lib/student-format";
import { createClient } from "@/lib/supabase/server";

export default async function StudentReportsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return <MyReports rows={[]} />;

  const [{ data: campus }, { data: offers }] = await Promise.all([
    supabase
      .from("campus_resource_reports")
      .select("id, reason, reason_code, detail, status, resolution_note, created_at, campus_explore_items(name_zh, name_en, slug, universities(slug))")
      .eq("reporter_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("reports")
      .select("id, reason, reason_code, detail, status, resolution_note, created_at, offers(title, title_en, slug)")
      .eq("reporter_id", user.id)
      .order("created_at", { ascending: false }),
  ]);

  const campusRows = (campus ?? []).map((row) => {
    const item = Array.isArray(row.campus_explore_items) ? row.campus_explore_items[0] : row.campus_explore_items;
    const school = Array.isArray(item?.universities) ? item.universities[0] : item?.universities;
    return {
      id: row.id,
      title: item?.name_zh || row.reason,
      titleEn: item?.name_en || "",
      href: item?.slug && school?.slug ? `/campus-life/${school.slug}/${item.slug}` : "",
      reason: row.reason_code || row.reason,
      detail: row.detail || "",
      status: row.status,
      note: row.resolution_note || "",
      createdAt: formatStudentTime(row.created_at),
    };
  });
  const offerRows = (offers ?? []).map((row) => {
    const item = Array.isArray(row.offers) ? row.offers[0] : row.offers;
    return {
      id: row.id,
      title: item?.title || row.reason,
      titleEn: offerEnglishTitle(item?.slug, item?.title_en),
      href: item?.slug ? `/offers/${item.slug}` : "",
      reason: row.reason_code || row.reason,
      detail: row.detail || "",
      status: row.status,
      note: row.resolution_note || "",
      createdAt: formatStudentTime(row.created_at),
    };
  });

  const rows = [...campusRows, ...offerRows].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return <MyReports rows={rows} />;
}
