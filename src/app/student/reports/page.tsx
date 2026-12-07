import { MyReports } from "@/components/student/MyReports";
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
      .select("id, reason, reason_code, status, resolution_note, created_at, campus_explore_items(name_zh, slug)")
      .eq("reporter_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("reports")
      .select("id, reason, reason_code, status, resolution_note, created_at, offers(title, slug)")
      .eq("reporter_id", user.id)
      .order("created_at", { ascending: false }),
  ]);

  const campusRows = (campus ?? []).map((row) => {
    const item = Array.isArray(row.campus_explore_items) ? row.campus_explore_items[0] : row.campus_explore_items;
    return {
      id: row.id,
      title: item?.name_zh || row.reason,
      reason: row.reason_code || row.reason,
      status: row.status,
      note: row.resolution_note || "",
      createdAt: row.created_at?.slice(0, 16)?.replace("T", " ") ?? "",
    };
  });
  const offerRows = (offers ?? []).map((row) => {
    const item = Array.isArray(row.offers) ? row.offers[0] : row.offers;
    return {
      id: row.id,
      title: item?.title || row.reason,
      reason: row.reason_code || row.reason,
      status: row.status,
      note: row.resolution_note || "",
      createdAt: row.created_at?.slice(0, 16)?.replace("T", " ") ?? "",
    };
  });

  return <MyReports rows={[...campusRows, ...offerRows]} />;
}
