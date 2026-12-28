import Link from "next/link";
import { AdminReport } from "@/components/admin/AdminReport";
import { parseDateRange } from "@/lib/admin-range";
import { loadAdminReport, type ReportDataset } from "@/lib/admin-report";
import { requireAdminPage } from "@/lib/admin-scope";
import { loadReviewQueue, taipeiDate } from "@/lib/data/deal-workflow";
import { DUAL_TAIPEI_REGIONS } from "@/lib/data/universities";
import { portalHome } from "@/lib/roles";
import { createClient } from "@/lib/supabase/server";

function count(datasets: ReportDataset[], key: string, status?: string) {
  const records = datasets.find((dataset) => dataset.key === key)?.records ?? [];
  return status ? records.filter((record) => record.status === status).length : records.length;
}

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string }>;
}) {
  const scope = await requireAdminPage();
  const isSuperAdmin = scope.role === "super_admin";
  const home = portalHome(scope.role);
  const params = await searchParams;
  const range = params.from ? parseDateRange(params.from, params.to) : null;
  const supabase = await createClient();
  const [datasets, queue, schools] = await Promise.all([
    loadAdminReport(scope),
    loadReviewQueue(scope.universityId),
    isSuperAdmin
      ? supabase.from("universities").select("id", { count: "exact", head: true }).eq("is_active", true).in("region", [...DUAL_TAIPEI_REGIONS])
      : Promise.resolve({ count: 0 }),
  ]);

  const totals = isSuperAdmin
    ? [
        { label: "使用者", value: count(datasets, "members"), hint: `已驗證學生 ${count(datasets, "members", "verified")}`, href: "/members" },
        { label: "合作商家", value: count(datasets, "merchants", "approved"), hint: `全部商家 ${count(datasets, "merchants")}`, href: "/merchants" },
        { label: "上架優惠", value: count(datasets, "offers", "published"), hint: `全部優惠 ${count(datasets, "offers")}`, href: "/offers" },
        { label: "優惠券領取", value: count(datasets, "coupons"), hint: `已核銷 ${count(datasets, "redemptions")}`, href: "/offers" },
        { label: "開放學校", value: schools.count ?? 0, hint: `學校管理員 ${count(datasets, "members", "university_admin")}`, href: "/universities" },
      ]
    : [];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-brand-deep">{isSuperAdmin ? "全平台統計分析" : "管理儀表板"}</h1>
          <p className="mt-2 text-sm text-brand-muted">
            {scope.universityId ? `${scope.schoolName}資料` : "全站資料"} · 選擇資料與期間，報表會即時更新。
          </p>
        </div>
        <Link href={`${home}/audit-logs`} className="rounded-full border border-brand-deep/20 px-4 py-1.5 text-sm text-brand-deep hover:bg-brand-sage/20">
          操作紀錄
        </Link>
      </div>
      {totals.length ? (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {totals.map((item) => (
            <Link key={item.label} href={`${home}${item.href}`} className="rounded-2xl border border-brand-deep/10 bg-brand-surface px-4 py-3 hover:border-brand-deep/25">
              <p className="text-xs text-brand-teal">{item.label}</p>
              <p className="mt-1 font-serif text-2xl text-brand-deep">{item.value}</p>
              <p className="mt-0.5 text-xs text-brand-muted">{item.hint}</p>
            </Link>
          ))}
        </div>
      ) : null}
      <AdminReport
        datasets={datasets}
        today={taipeiDate(new Date().toISOString())}
        isSuperAdmin={isSuperAdmin}
        initialQueue={queue}
        initialFrom={range?.from}
        initialTo={range?.to}
      />
    </div>
  );
}
