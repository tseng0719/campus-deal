import Link from "next/link";
import { redirect } from "next/navigation";
import { DashboardCharts } from "@/components/admin/DashboardCharts";
import { StatBlock } from "@/components/layout/PortalNav";
import { loadAdminDashboard } from "@/lib/admin-dashboard";
import { parseDateRange } from "@/lib/admin-range";
import { getAdminScope } from "@/lib/admin-scope";

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string }>;
}) {
  const scope = await getAdminScope();
  if (!scope) redirect("/login?next=/admin");
  const params = await searchParams;
  const range = parseDateRange(params.from, params.to);
  const data = await loadAdminDashboard(scope, range);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-brand-deep">管理儀表板</h1>
          <p className="mt-2 text-sm text-brand-deep/65">
            {data.scopeLabelZh} · {range.from} 至 {range.to}
          </p>
        </div>
        <div className="flex flex-wrap gap-3 text-sm">
          <Link
            href={`/admin/export?kind=dashboard&from=${range.from}&to=${range.to}`}
            className="border border-brand-deep bg-white px-3 py-2 font-semibold text-brand-deep hover:bg-brand-mint"
          >
            匯出 CSV
          </Link>
          <Link href="/admin/audit-logs" className="border border-brand-deep bg-brand-butter px-3 py-2 font-semibold text-brand-deep hover:bg-white">
            操作紀錄
          </Link>
        </div>
      </div>

      <form className="page-card mt-6 flex flex-wrap items-end gap-3 p-4" method="get">
        <label className="text-sm text-brand-deep">
          開始日
          <input
            type="date"
            name="from"
            defaultValue={range.from}
            className="mt-1 block border border-brand-deep/20 bg-white px-3 py-2"
          />
        </label>
        <label className="text-sm text-brand-deep">
          結束日
          <input
            type="date"
            name="to"
            defaultValue={range.to}
            className="mt-1 block border border-brand-deep/20 bg-white px-3 py-2"
          />
        </label>
        <button type="submit" className="bg-brand-deep px-4 py-2 text-sm text-brand-cream">
          套用區間
        </button>
      </form>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {data.kpis.map((kpi) => (
          <StatBlock
            key={kpi.key}
            label={kpi.labelZh}
            value={String(kpi.value)}
            hint={kpi.formulaZh}
          />
        ))}
      </div>

      <DashboardCharts
        bar={data.bar}
        pie={data.pie}
        line={data.line}
        barTitle={data.barTitleZh}
        pieTitle={data.pieTitleZh}
        lineTitle={data.lineTitleZh}
      />
    </div>
  );
}
