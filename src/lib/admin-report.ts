import "server-only";
import type { AdminScope } from "@/lib/admin-scope";
import { one, taipeiDate } from "@/lib/data/deal-workflow";
import { dealTypeLabel, dealTypeOf } from "@/lib/offers/deal-type";
import { adminHref, normalizeRole, roleLabel } from "@/lib/roles";
import { createClient } from "@/lib/supabase/server";

export type ReportRecord = {
  date: string;
  status: string;
  category: string;
  school: string;
};

export type ReportDataset = {
  key: string;
  label: string;
  href: string;
  categoryLabel: string;
  hasSchool: boolean;
  records: ReportRecord[];
};

type Named = { name_zh: string } | { name_zh: string }[] | null;
type Row = Record<string, unknown>;

const PAGE = 1000;

async function all(build: (from: number, to: number) => PromiseLike<{ data: unknown[] | null; error: unknown }>) {
  const rows: Row[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await build(from, from + PAGE - 1);
    if (error || !data) break;
    rows.push(...(data as Row[]));
    if (data.length < PAGE) break;
  }
  return rows;
}

const str = (value: unknown) => (typeof value === "string" ? value : "");
const name = (value: unknown, fallback = "未分類") => one(value as Named)?.name_zh || fallback;

export async function loadAdminReport(scope: AdminScope): Promise<ReportDataset[]> {
  const supabase = await createClient();
  const schoolId = scope.universityId;

  const scoped = (table: string, columns: string) =>
    all((from, to) => {
      let query = supabase.from(table).select(columns);
      if (schoolId) query = query.eq("university_id", schoolId);
      return query.order("created_at").order("id").range(from, to);
    });

  const [campus, verifications, submissions, campusReports, partnerships, schools] = await Promise.all([
    scoped("campus_explore_items", "id, status, created_at, university_id, campus_explore_categories(name_zh)"),
    scoped("student_verifications", "id, status, created_at, university_id"),
    all((from, to) => {
      let query = supabase
        .from("campus_resource_submissions")
        .select("id, status, created_at, university_id, info_scope, campus_category_id, offer_category_id")
        .neq("status", "draft");
      if (schoolId) query = query.eq("university_id", schoolId).eq("info_scope", "campus");
      return query.order("created_at").order("id").range(from, to);
    }),
    schoolId
      ? Promise.resolve([] as Row[])
      : all((from, to) =>
          supabase
            .from("campus_resource_reports")
            .select("id, status, reason, created_at, campus_explore_items!inner(university_id)")
            .order("created_at")
            .order("id")
            .range(from, to),
        ),
    all((from, to) => {
      let query = supabase
        .from("offer_universities")
        .select("offer_id, university_id, review_status, offers!inner(deal_type, status, created_at, submitted_at, categories(name_zh))")
        .eq("offers.deal_type", "campus_partnership")
        .neq("offers.status", "draft");
      if (schoolId) query = query.eq("university_id", schoolId);
      return query.order("offer_id").order("university_id").range(from, to);
    }),
    supabase.from("universities").select("id, name_zh"),
  ]);

  const schoolNames = new Map((schools.data ?? []).map((row) => [row.id as string, row.name_zh as string]));
  const school = (id: unknown) => schoolNames.get(str(id)) ?? "全站";

  const [{ data: campusCategories }, { data: offerCategories }] = await Promise.all([
    supabase.from("campus_explore_categories").select("id, name_zh"),
    supabase.from("categories").select("id, name_zh"),
  ]);
  const categoryNames = new Map(
    [...(campusCategories ?? []), ...(offerCategories ?? [])].map((row) => [row.id as string, row.name_zh as string]),
  );

  const reportRecords: ReportRecord[] = campusReports.map((row) => ({
    date: taipeiDate(str(row.created_at)),
    status: str(row.status),
    category: str(row.reason) || "其他",
    school: school(one(row.campus_explore_items as { university_id: string } | { university_id: string }[])?.university_id),
  }));

  const datasets: ReportDataset[] = [
    {
      key: "campus",
      label: "校園福利",
      href: "/admin/campus-explore",
      categoryLabel: "分類",
      hasSchool: true,
      records: campus.map((row) => ({
        date: taipeiDate(str(row.created_at)),
        status: str(row.status),
        category: name(row.campus_explore_categories),
        school: school(row.university_id),
      })),
    },
    {
      key: "verifications",
      label: "學生驗證",
      href: "/admin/verifications",
      categoryLabel: "",
      hasSchool: true,
      records: verifications.map((row) => ({
        date: taipeiDate(str(row.created_at)),
        status: str(row.status),
        category: "",
        school: school(row.university_id),
      })),
    },
    {
      key: "partnerships",
      label: "校級特約優惠",
      href: "/admin/partnerships",
      categoryLabel: "分類",
      hasSchool: true,
      records: partnerships.map((row) => {
        const offer = one(row.offers as Row | Row[]);
        return {
          date: taipeiDate(str(offer?.submitted_at) || str(offer?.created_at)),
          status: str(row.review_status),
          category: name(offer?.categories),
          school: school(row.university_id),
        };
      }),
    },
    {
      key: "submissions",
      label: "學生投稿",
      href: "/admin/submissions",
      categoryLabel: "分類",
      hasSchool: true,
      records: submissions.map((row) => ({
        date: taipeiDate(str(row.created_at)),
        status: str(row.status),
        category: categoryNames.get(str(row.campus_category_id) || str(row.offer_category_id)) ?? "未分類",
        school: school(row.university_id),
      })),
    },
    {
      key: "reports",
      label: "問題回報",
      href: "/admin/reports",
      categoryLabel: "回報原因",
      hasSchool: true,
      records: reportRecords,
    },
  ];

  if (schoolId) {
    const [campusSet, verificationSet, partnershipSet, submissionSet] = datasets;
    return [verificationSet, partnershipSet, submissionSet, campusSet];
  }

  const [offers, merchants, coupons, redemptions, members, offerReports, adminApps] = await Promise.all([
    scoped("offers", "id, status, created_at, source_type, deal_type, categories(name_zh)"),
    scoped("merchants", "id, status, created_at, categories(name_zh)"),
    all((from, to) =>
      supabase
        .from("coupons")
        .select("id, status, claimed_at, offers(title), profiles(university_id)")
        .order("claimed_at")
        .order("id")
        .range(from, to),
    ),
    all((from, to) =>
      supabase
        .from("redemptions")
        .select("id, redeemed_at, merchants(name)")
        .order("redeemed_at")
        .order("id")
        .range(from, to),
    ),
    scoped("profiles", "id, role, student_status, created_at, university_id"),
    scoped("reports", "id, status, reason, created_at"),
    scoped("school_admin_applications", "id, status, created_at, university_id"),
  ]);

  reportRecords.push(
    ...offerReports.map((row) => ({
      date: taipeiDate(str(row.created_at)),
      status: str(row.status),
      category: str(row.reason) || "其他",
      school: "全站",
    })),
  );

  const platform: ReportDataset[] = [
    {
      key: "offers",
      label: "平台優惠",
      href: "/admin/offers",
      categoryLabel: "優惠類型",
      hasSchool: false,
      records: offers.map((row) => ({
        date: taipeiDate(str(row.created_at)),
        status: str(row.status),
        category: dealTypeLabel(dealTypeOf(str(row.source_type), str(row.deal_type))),
        school: "全站",
      })),
    },
    {
      key: "coupons",
      label: "優惠券領取",
      href: "/admin/offers",
      categoryLabel: "優惠活動",
      hasSchool: true,
      records: coupons.map((row) => ({
        date: taipeiDate(str(row.claimed_at)),
        status: str(row.status),
        category: one(row.offers as { title: string } | { title: string }[])?.title ?? "優惠",
        school: school(one(row.profiles as { university_id: string } | { university_id: string }[])?.university_id),
      })),
    },
    {
      key: "redemptions",
      label: "優惠券核銷",
      href: "/admin/offers",
      categoryLabel: "商家",
      hasSchool: false,
      records: redemptions.map((row) => ({
        date: taipeiDate(str(row.redeemed_at)),
        status: "used",
        category: one(row.merchants as { name: string } | { name: string }[])?.name ?? "商家",
        school: "全站",
      })),
    },
    {
      key: "merchants",
      label: "商家",
      href: "/admin/merchants",
      categoryLabel: "分類",
      hasSchool: false,
      records: merchants.map((row) => ({
        date: taipeiDate(str(row.created_at)),
        status: str(row.status),
        category: name(row.categories),
        school: "全站",
      })),
    },
    {
      key: "members",
      label: "會員",
      href: "/admin/members",
      categoryLabel: "身分",
      hasSchool: true,
      records: members.map((row) => ({
        date: taipeiDate(str(row.created_at)),
        status: row.role === "student" ? str(row.student_status) || "unverified" : normalizeRole(str(row.role), str(row.university_id)) ?? str(row.role),
        category: roleLabel(str(row.role), str(row.university_id)),
        school: school(row.university_id),
      })),
    },
    ...datasets,
    {
      key: "school-admins",
      label: "學校管理員申請",
      href: "/admin/school-admins",
      categoryLabel: "",
      hasSchool: true,
      records: adminApps.map((row) => ({
        date: taipeiDate(str(row.created_at)),
        status: str(row.status),
        category: "",
        school: school(row.university_id),
      })),
    },
  ];
  return platform.map((dataset) => ({ ...dataset, href: adminHref(dataset.href, true) }));
}
