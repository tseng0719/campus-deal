"use client";

import Link from "next/link";
import { useLocale } from "@/lib/i18n/LocaleProvider";

const statusLabel = {
  pending: { zh: "待審核", en: "Pending" },
  approved: { zh: "已通過", en: "Approved" },
  revision_required: { zh: "待補充", en: "Needs revision" },
  rejected: { zh: "已拒絕", en: "Rejected" },
} as const;

export function AdminReviewDashboard({
  counts,
  openReports,
  rows,
  schools,
  schoolLocked = false,
  categories,
  filters,
}: {
  counts: Record<string, number>;
  openReports: number;
  rows: { id: string; name: string; provider: string; scope: string; school: string; status: string; createdAt: string }[];
  schools: { id: string; name: string }[];
  schoolLocked?: boolean;
  categories: { id: string; name: string }[];
  filters: { status?: string; scope?: string; school?: string; category?: string; from?: string };
}) {
  const { locale } = useLocale();
  const en = locale === "en";
  const label = (status: string) => (en ? statusLabel[status as keyof typeof statusLabel]?.en : statusLabel[status as keyof typeof statusLabel]?.zh) || status;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-serif text-3xl text-brand-deep">{en ? "Submission review" : "投稿審核"}</h1>
        <Link href="/admin/export?kind=submissions" className="border border-brand-deep/25 px-3 py-2 text-sm text-brand-deep">
          {en ? "Export CSV" : "匯出 CSV"}
        </Link>
      </div>
      <dl className="mt-6 grid grid-cols-2 gap-4 text-sm sm:grid-cols-5">
        <div><dt className="text-brand-deep/50">{en ? "Pending" : "待審核"}</dt><dd className="font-serif text-2xl">{counts.pending ?? 0}</dd></div>
        <div><dt className="text-brand-deep/50">{en ? "Approved" : "已通過"}</dt><dd className="font-serif text-2xl">{counts.approved ?? 0}</dd></div>
        <div><dt className="text-brand-deep/50">{en ? "Revision" : "待補充"}</dt><dd className="font-serif text-2xl">{counts.revision_required ?? 0}</dd></div>
        <div><dt className="text-brand-deep/50">{en ? "Rejected" : "已拒絕"}</dt><dd className="font-serif text-2xl">{counts.rejected ?? 0}</dd></div>
        <div><dt className="text-brand-deep/50">{en ? "Open reports" : "待處理回報"}</dt><dd className="font-serif text-2xl">{openReports}</dd></div>
      </dl>
      <form className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap" method="get">
        <select name="status" defaultValue={filters.status ?? ""} className="field-input field-inline text-sm">
          <option value="">{en ? "All statuses" : "所有狀態"}</option>
          {Object.keys(statusLabel).map((status) => (
            <option key={status} value={status}>{label(status)}</option>
          ))}
        </select>
        {schoolLocked ? null : (
          <>
            <select name="scope" defaultValue={filters.scope ?? ""} className="field-input field-inline text-sm">
              <option value="">{en ? "All types" : "所有類型"}</option>
              <option value="nationwide">{en ? "Nationwide" : "全台優惠"}</option>
              <option value="campus">{en ? "Campus" : "校園資源"}</option>
            </select>
            <select name="school" defaultValue={filters.school ?? ""} className="field-input field-inline text-sm">
              <option value="">{en ? "All schools" : "所有學校"}</option>
              {schools.map((school) => (
                <option key={school.id} value={school.id}>{school.name}</option>
              ))}
            </select>
          </>
        )}
        <select name="category" defaultValue={filters.category ?? ""} className="field-input field-inline text-sm">
          <option value="">{en ? "All categories" : "所有分類"}</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>{category.name}</option>
          ))}
        </select>
        <input name="from" type="date" defaultValue={filters.from ?? ""} className="field-input field-inline text-sm" />
        <button className="bg-brand-deep px-4 py-2 text-sm font-semibold text-brand-cream">{en ? "Filter" : "篩選"}</button>
      </form>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="text-brand-deep/50">
            <tr>
              <th className="py-2 font-normal">{en ? "Name" : "名稱"}</th>
              <th className="font-normal">{en ? "Type" : "類型"}</th>
              <th className="font-normal">{en ? "School" : "學校"}</th>
              <th className="font-normal">{en ? "Status" : "狀態"}</th>
              <th className="font-normal">{en ? "Submitted" : "時間"}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-t border-brand-deep/10">
                <td className="py-3">
                  <Link href={`/admin/submissions/${row.id}`} className="text-brand-teal">{row.name}</Link>
                  <div className="text-xs text-brand-deep/45">{row.provider}</div>
                </td>
                <td>{row.scope === "nationwide" ? (en ? "Nationwide" : "全台") : en ? "Campus" : "校園"}</td>
                <td>{row.school || "—"}</td>
                <td>{label(row.status)}</td>
                <td>{row.createdAt}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
