import { AdminReviewDashboard } from "@/components/admin/AdminReviewDashboard";
import { requireAdminPage } from "@/lib/admin-scope";
import { DUAL_TAIPEI_REGIONS } from "@/lib/data/universities";
import { createClient } from "@/lib/supabase/server";

export default async function AdminSubmissionsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; scope?: string; school?: string; category?: string; from?: string }>;
}) {
  const filters = await searchParams;
  const scope = await requireAdminPage("/admin/submissions");
  const schoolId = scope.universityId;
  const supabase = await createClient();
  const statuses = ["pending", "approved", "revision_required", "rejected"] as const;
  const counts = await Promise.all(
    statuses.map(async (status) => {
      let countQuery = supabase
        .from("campus_resource_submissions")
        .select("id", { count: "exact", head: true })
        .eq("status", status);
      if (schoolId) {
        countQuery = countQuery.eq("university_id", schoolId).eq("info_scope", "campus");
      } else if (filters.scope === "campus" || filters.scope === "nationwide") {
        countQuery = countQuery.eq("info_scope", filters.scope);
      }
      const { count } = await countQuery;
      return [status, count ?? 0] as const;
    }),
  );
  const { count: openReports } = schoolId
    ? { count: 0 }
    : await supabase
        .from("campus_resource_reports")
        .select("id", { count: "exact", head: true })
        .in("status", ["pending", "open", "in_review"]);
  const { count: openOfferReports } = schoolId
    ? { count: 0 }
    : await supabase
        .from("reports")
        .select("id", { count: "exact", head: true })
        .in("status", ["open", "reviewing"]);

  let query = supabase
    .from("campus_resource_submissions")
    .select("id, name_zh, status, info_scope, created_at, provider_name, universities(name_zh)")
    .order("created_at", { ascending: false })
    .limit(80);
  if (filters.status) query = query.eq("status", filters.status);
  if (schoolId) {
    query = query.eq("university_id", schoolId).eq("info_scope", "campus");
  } else {
    if (filters.scope) query = query.eq("info_scope", filters.scope);
    if (filters.school) query = query.eq("university_id", filters.school);
  }
  if (filters.category && /^[0-9a-f-]{36}$/i.test(filters.category)) {
    query = query.or(`offer_category_id.eq.${filters.category},campus_category_id.eq.${filters.category}`);
  }
  if (filters.from) query = query.gte("created_at", filters.from);
  const [{ data: rows, error }, { data: schools }, { data: offerCategories }, { data: campusCategories }] = await Promise.all([
    query,
    supabase
      .from("universities")
      .select("id, name_zh")
      .eq("is_active", true)
      .in("region", [...DUAL_TAIPEI_REGIONS])
      .order("name_zh"),
    schoolId
      ? Promise.resolve({ data: [] as { id: string; name_zh: string }[] })
      : supabase.from("categories").select("id, name_zh").order("sort_order"),
    supabase.from("campus_explore_categories").select("id, name_zh").order("sort_order"),
  ]);
  return (
    <AdminReviewDashboard
      counts={Object.fromEntries(counts)}
      openReports={(openReports ?? 0) + (openOfferReports ?? 0)}
      filters={filters}
      schoolLocked={Boolean(schoolId)}
      schemaNotice={Boolean(error)}
      schools={(schools ?? [])
        .filter((school) => !schoolId || school.id === schoolId)
        .map((school) => ({ id: school.id, name: school.name_zh }))}
      categories={[
        ...(offerCategories ?? []).map((category) => ({ id: category.id, name: category.name_zh })),
        ...(campusCategories ?? []).map((category) => ({ id: category.id, name: category.name_zh })),
      ]}
      rows={(rows ?? []).map((row) => {
        const school = Array.isArray(row.universities) ? row.universities[0] : row.universities;
        return {
          id: row.id,
          name: row.name_zh,
          provider: row.provider_name ?? "",
          scope: row.info_scope,
          school: school?.name_zh || "",
          status: row.status,
          createdAt: row.created_at?.slice(0, 16)?.replace("T", " ") ?? "",
        };
      })}
    />
  );
}
