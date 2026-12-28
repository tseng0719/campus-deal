import Link from "next/link";
import { AdminReport } from "@/components/admin/AdminReport";
import { parseDateRange } from "@/lib/admin-range";
import { loadAdminReport } from "@/lib/admin-report";
import { requireAdminPage } from "@/lib/admin-scope";
import { loadReviewQueue, taipeiDate } from "@/lib/data/deal-workflow";

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string }>;
}) {
  const scope = await requireAdminPage();
  const params = await searchParams;
  const range = params.from ? parseDateRange(params.from, params.to) : null;
  const [datasets, queue] = await Promise.all([loadAdminReport(scope), loadReviewQueue(scope.universityId)]);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-brand-deep">管理儀表板</h1>
          <p className="mt-2 text-sm text-brand-muted">
            {scope.universityId ? `${scope.schoolName}資料` : "全站資料"} · 選擇資料與期間，報表會即時更新。
          </p>
        </div>
        <Link href="/admin/audit-logs" className="rounded-full border border-brand-deep/20 px-4 py-1.5 text-sm text-brand-deep hover:bg-brand-sage/20">
          操作紀錄
        </Link>
      </div>
      <AdminReport
        datasets={datasets}
        today={taipeiDate(new Date().toISOString())}
        isSuperAdmin={!scope.universityId}
        initialQueue={queue}
        initialFrom={range?.from}
        initialTo={range?.to}
      />
    </div>
  );
}
