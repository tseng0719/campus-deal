import { eachDate, type DateRange } from "@/lib/admin-range";
import type { AdminScope } from "@/lib/admin-scope";
import { createClient } from "@/lib/supabase/server";

export type DashboardKpi = {
  key: string;
  labelZh: string;
  labelEn: string;
  value: number;
  formulaZh: string;
  formulaEn: string;
};

export type NamedCount = { name: string; value: number };
export type DailyCount = { date: string; value: number };

export type DashboardData = {
  range: DateRange;
  scopeLabelZh: string;
  scopeLabelEn: string;
  kpis: DashboardKpi[];
  bar: NamedCount[];
  pie: NamedCount[];
  line: DailyCount[];
  barTitleZh: string;
  barTitleEn: string;
  pieTitleZh: string;
  pieTitleEn: string;
  lineTitleZh: string;
  lineTitleEn: string;
};

function inRange(value: string | null | undefined, range: DateRange) {
  if (!value) return false;
  return value >= range.fromIso && value <= range.toIso;
}

function taipeiDay(value: string) {
  return new Date(value).toLocaleDateString("en-CA", { timeZone: "Asia/Taipei" });
}

function countByDay(values: string[], range: DateRange): DailyCount[] {
  const counts = new Map(eachDate(range.from, range.to).map((date) => [date, 0]));
  for (const value of values) {
    const day = taipeiDay(value);
    if (counts.has(day)) counts.set(day, (counts.get(day) ?? 0) + 1);
  }
  return [...counts.entries()].map(([date, value]) => ({ date, value }));
}

export async function loadAdminDashboard(
  scope: AdminScope,
  range: DateRange,
): Promise<DashboardData> {
  const supabase = await createClient();
  const schoolId = scope.universityId;

  let submissionQuery = supabase
    .from("campus_resource_submissions")
    .select("id, status, created_at, university_id, info_scope, campus_category_id, offer_category_id");
  if (schoolId) {
    submissionQuery = submissionQuery.eq("university_id", schoolId).eq("info_scope", "campus");
  }

  let campusQuery = supabase
    .from("campus_explore_items")
    .select("id, status, created_at, university_id, category_id, campus_explore_categories(name_zh)");
  if (schoolId) campusQuery = campusQuery.eq("university_id", schoolId);

  let verificationQuery = supabase
    .from("student_verifications")
    .select("id, status, created_at, university_id");
  if (schoolId) verificationQuery = verificationQuery.eq("university_id", schoolId);

  const [
    { data: submissions },
    { data: campusItems },
    { data: verifications },
    { data: offers },
    { data: coupons },
    { data: merchants },
    { data: campusReports },
    { data: offerReports },
  ] = await Promise.all([
    submissionQuery,
    campusQuery,
    verificationQuery,
    schoolId
      ? Promise.resolve({ data: [] as Array<{ id: string; status: string; created_at: string; source_type: string }> })
      : supabase.from("offers").select("id, status, created_at, source_type"),
    schoolId
      ? Promise.resolve({ data: [] as Array<{ id: string; claimed_at: string; status: string }> })
      : supabase.from("coupons").select("id, claimed_at, status"),
    schoolId
      ? Promise.resolve({ data: [] as Array<{ id: string; status: string; created_at: string }> })
      : supabase.from("merchants").select("id, status, created_at"),
    schoolId
      ? supabase
          .from("campus_resource_reports")
          .select("id, status, created_at, campus_explore_items!inner(university_id)")
          .eq("campus_explore_items.university_id", schoolId)
      : supabase.from("campus_resource_reports").select("id, status, created_at"),
    schoolId
      ? Promise.resolve({ data: [] as Array<{ id: string; status: string; created_at: string }> })
      : supabase.from("reports").select("id, status, created_at"),
  ]);

  const submissionRows = submissions ?? [];
  const campusRows = campusItems ?? [];
  const verificationRows = verifications ?? [];
  const offerRows = offers ?? [];
  const couponRows = coupons ?? [];
  const merchantRows = merchants ?? [];

  const campusInRange = campusRows.filter((row) => inRange(row.created_at, range));
  const submissionsInRange = submissionRows.filter((row) => inRange(row.created_at, range));

  const newSubmissions = submissionsInRange.length;
  const newCampus = campusInRange.length;
  const publishedCampus = campusInRange.filter((row) => row.status === "published").length;
  const publishedOffers = offerRows.filter(
    (row) => row.status === "published" && inRange(row.created_at, range),
  ).length;
  const claims = couponRows.filter((row) => inRange(row.claimed_at, range)).length;
  const pending =
    submissionRows.filter((row) => row.status === "pending" && inRange(row.created_at, range)).length +
    verificationRows.filter((row) => row.status === "pending" && inRange(row.created_at, range)).length +
    (campusReports ?? []).filter(
      (row) => ["pending", "open", "in_review"].includes(row.status) && inRange(row.created_at, range),
    ).length +
    (offerReports ?? []).filter(
      (row) => ["open", "reviewing"].includes(row.status) && inRange(row.created_at, range),
    ).length +
    merchantRows.filter((row) => row.status === "pending" && inRange(row.created_at, range)).length +
    offerRows.filter(
      (row) => row.source_type === "merchant" && row.status === "pending_review" && inRange(row.created_at, range),
    ).length;

  const categoryCounts = new Map<string, number>();
  for (const row of campusInRange) {
    const category = Array.isArray(row.campus_explore_categories)
      ? row.campus_explore_categories[0]
      : row.campus_explore_categories;
    const name = category?.name_zh || "未分類";
    categoryCounts.set(name, (categoryCounts.get(name) ?? 0) + 1);
  }

  const statusCounts = new Map<string, number>();
  const statusSource = schoolId ? campusInRange : submissionsInRange;
  for (const row of statusSource) {
    statusCounts.set(row.status, (statusCounts.get(row.status) ?? 0) + 1);
  }
  if (!statusCounts.size) {
    for (const row of campusInRange) {
      statusCounts.set(row.status, (statusCounts.get(row.status) ?? 0) + 1);
    }
  }

  const lineSource = schoolId
    ? campusRows.filter((row) => inRange(row.created_at, range)).map((row) => row.created_at)
    : submissionRows.filter((row) => inRange(row.created_at, range)).map((row) => row.created_at);

  const kpis: DashboardKpi[] = schoolId
    ? [
        {
          key: "new-campus",
          labelZh: "期間新增校園優惠",
          labelEn: "New campus deals",
          value: newCampus,
          formulaZh: "選定日期內建立的本校校園優惠筆數",
          formulaEn: "Campus deals created for this school in the selected dates",
        },
        {
          key: "published-campus",
          labelZh: "已發布校園優惠",
          labelEn: "Published campus deals",
          value: publishedCampus,
          formulaZh: "選定日期內建立、且目前為 published 的本校校園優惠",
          formulaEn: "This school's published campus deals created in the selected dates",
        },
        {
          key: "pending",
          labelZh: "待審核件數",
          labelEn: "Pending reviews",
          value: pending,
          formulaZh: "選定日期內仍待審的投稿、學生驗證與未結案回報",
          formulaEn: "Pending submissions, verifications, and open reports created in the selected dates",
        },
        {
          key: "submissions",
          labelZh: "期間學生投稿",
          labelEn: "Student submissions",
          value: newSubmissions,
          formulaZh: "選定日期內本校學生投稿筆數",
          formulaEn: "This school's student submissions in the selected dates",
        },
      ]
    : [
        {
          key: "submissions",
          labelZh: "期間學生投稿",
          labelEn: "Student submissions",
          value: newSubmissions,
          formulaZh: "選定日期內新增的投稿筆數",
          formulaEn: "Submissions created in the selected dates",
        },
        {
          key: "published-offers",
          labelZh: "期間發布優惠",
          labelEn: "Offers published",
          value: publishedOffers + publishedCampus,
          formulaZh: "選定日期內建立且目前公開的官方／合作／校園優惠",
          formulaEn: "Public official, partner, and campus deals created in the selected dates",
        },
        {
          key: "pending",
          labelZh: "待審核件數",
          labelEn: "Pending reviews",
          value: pending,
          formulaZh: "選定日期內仍待審的投稿、驗證、商家、商家優惠與未結案回報",
          formulaEn: "Pending submissions, verifications, merchants, merchant offers, and open reports created in the selected dates",
        },
        {
          key: "claims",
          labelZh: "期間領券數",
          labelEn: "Coupons claimed",
          value: claims,
          formulaZh: "選定日期內成功領取的合作優惠券",
          formulaEn: "Partner coupons claimed in the selected dates",
        },
      ];

  return {
    range,
    scopeLabelZh: schoolId ? `${scope.schoolName}資料` : "全站資料",
    scopeLabelEn: schoolId ? `${scope.schoolNameEn || scope.schoolName} data` : "Platform-wide data",
    kpis,
    bar: [...categoryCounts.entries()]
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8),
    pie: [...statusCounts.entries()].map(([name, value]) => ({ name, value })),
    line: countByDay(lineSource, range),
    barTitleZh: "期間校園優惠分類",
    barTitleEn: "Campus deals by category",
    pieTitleZh: schoolId ? "期間校園優惠狀態" : "期間投稿狀態",
    pieTitleEn: schoolId ? "Campus deal status" : "Submission status",
    lineTitleZh: schoolId ? "每日新增校園優惠" : "每日新增投稿",
    lineTitleEn: schoolId ? "Campus deals per day" : "Submissions per day",
  };
}
