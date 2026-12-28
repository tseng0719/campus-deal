"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { presentText } from "@/lib/i18n/to-english";

const statusLabel = {
  pending: { zh: "待審核", en: "Pending" },
  approved: { zh: "已通過", en: "Approved" },
  revision_required: { zh: "待補充", en: "Needs revision" },
  rejected: { zh: "已拒絕", en: "Rejected" },
  draft: { zh: "草稿", en: "Draft" },
  withdrawn: { zh: "已撤回", en: "Withdrawn" },
} as const;

export function AdminReviewDashboard({
  counts,
  openReports,
  rows,
  schools,
  schoolLocked = false,
  schemaNotice = false,
  categories,
  filters,
}: {
  counts: Record<string, number>;
  openReports: number;
  rows: { id: string; name: string; provider: string; scope: string; school: string; status: string; createdAt: string }[];
  schools: { id: string; name: string }[];
  schoolLocked?: boolean;
  schemaNotice?: boolean;
  categories: { id: string; name: string }[];
  filters: { status?: string; scope?: string; school?: string; category?: string; from?: string };
}) {
  const { locale } = useLocale();
  const en = locale === "en";
  const label = (status: string) => (en ? statusLabel[status as keyof typeof statusLabel]?.en : statusLabel[status as keyof typeof statusLabel]?.zh) || status;
  const listHref = schoolLocked ? "/admin/submissions" : "/super-admin/submissions";
  const exportHref = schoolLocked ? "/admin/export?kind=submissions" : "/super-admin/export?kind=submissions";
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<"created" | "name" | "status">("created");
  const [columns, setColumns] = useState({ type: true, school: true, status: true, created: true });
  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const list = rows.filter((row) => !needle || `${row.name} ${row.provider} ${row.school} ${presentText(locale, row.name)} ${presentText(locale, row.provider)} ${presentText(locale, row.school)}`.toLowerCase().includes(needle));
    return [...list].sort((a, b) => {
      if (sort === "name") return presentText(locale, a.name).localeCompare(presentText(locale, b.name), locale === "en" ? "en" : "zh-Hant");
      if (sort === "status") return a.status.localeCompare(b.status);
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [rows, query, sort, locale]);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-serif text-3xl text-brand-deep">{en ? "Submission review" : "投稿審核"}</h1>
        <Link href={exportHref} className="border border-brand-deep/25 px-3 py-2 text-sm text-brand-deep">
          {en ? "Export CSV" : "匯出 CSV"}
        </Link>
      </div>
      {schemaNotice ? (
        <p className="status-banner mt-4 text-sm">
          {en
            ? "Run supabase/migrations/20261228050000_campus_submission_school_review.sql in the Supabase SQL editor, then refresh."
            : "請在 Supabase SQL Editor 執行 supabase/migrations/20261228050000_campus_submission_school_review.sql 後重新整理。"}
        </p>
      ) : null}
      {schoolLocked ? (
        <p className="mt-3 text-sm text-brand-deep/65">
          {en ? "You review campus submissions for your school." : "校級投稿由本校管理員審核。"}
        </p>
      ) : (
        <p className="mt-3 text-sm text-brand-deep/65">
          {en ? "Nationwide submissions are reviewed here. Campus submissions are reviewed by each school's admin." : "全台投稿在這裡審核。校級投稿由各校管理員審核。"}
        </p>
      )}
      <dl className="mt-6 grid grid-cols-2 gap-4 text-sm sm:grid-cols-5">
        <div><dt className="text-brand-deep/50">{en ? "Pending" : "待審核"}</dt><dd className="font-serif text-2xl">{counts.pending ?? 0}</dd></div>
        <div><dt className="text-brand-deep/50">{en ? "Approved" : "已通過"}</dt><dd className="font-serif text-2xl">{counts.approved ?? 0}</dd></div>
        <div><dt className="text-brand-deep/50">{en ? "Revision" : "待補充"}</dt><dd className="font-serif text-2xl">{counts.revision_required ?? 0}</dd></div>
        <div><dt className="text-brand-deep/50">{en ? "Rejected" : "已拒絕"}</dt><dd className="font-serif text-2xl">{counts.rejected ?? 0}</dd></div>
        {schoolLocked ? null : <div><dt className="text-brand-deep/50">{en ? "Open reports" : "待處理回報"}</dt><dd className="font-serif text-2xl">{openReports}</dd></div>}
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
                <option key={school.id} value={school.id}>{presentText(locale, school.name)}</option>
              ))}
            </select>
          </>
        )}
        <select name="category" defaultValue={filters.category ?? ""} className="field-input field-inline text-sm">
          <option value="">{en ? "All categories" : "所有分類"}</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>{presentText(locale, category.name)}</option>
          ))}
        </select>
        <input name="from" type="date" defaultValue={filters.from ?? ""} className="field-input field-inline text-sm" />
        <button className="bg-brand-deep px-4 py-2 text-sm font-semibold text-brand-cream">{en ? "Filter" : "篩選"}</button>
      </form>
      <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={en ? "Search name, provider, or school" : "搜尋名稱、提供單位或學校"}
          aria-label={en ? "Search submissions" : "搜尋投稿"}
          className="field-input field-inline text-sm"
        />
        <label className="text-xs text-brand-muted">
          {en ? "Sort" : "排序"}
          <select value={sort} onChange={(event) => setSort(event.target.value as typeof sort)} className="ml-1 border border-brand-deep/20 bg-white px-2 py-1 text-xs text-brand-deep">
            <option value="created">{en ? "Newest" : "最新"}</option>
            <option value="name">{en ? "Name" : "名稱"}</option>
            <option value="status">{en ? "Status" : "狀態"}</option>
          </select>
        </label>
        <details className="text-xs text-brand-deep">
          <summary className="cursor-pointer">{en ? "Columns" : "顯示欄位"}</summary>
          <div className="mt-2 flex flex-wrap gap-2">
            {([
              ["type", en ? "Type" : "類型"],
              ["school", en ? "School" : "學校"],
              ["status", en ? "Status" : "狀態"],
              ["created", en ? "Submitted" : "時間"],
            ] as const).map(([key, text]) => (
              <label key={key} className="inline-flex items-center gap-1">
                <input
                  type="checkbox"
                  checked={columns[key]}
                  onChange={(event) => setColumns((current) => ({ ...current, [key]: event.target.checked }))}
                />
                {text}
              </label>
            ))}
          </div>
        </details>
      </div>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="text-brand-deep/50">
            <tr>
              <th className="py-2 font-normal">{en ? "Name" : "名稱"}</th>
              {columns.type ? <th className="font-normal">{en ? "Type" : "類型"}</th> : null}
              {columns.school ? <th className="font-normal">{en ? "School" : "學校"}</th> : null}
              {columns.status ? <th className="font-normal">{en ? "Status" : "狀態"}</th> : null}
              {columns.created ? <th className="font-normal">{en ? "Submitted" : "時間"}</th> : null}
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => (
              <tr key={row.id} className="border-t border-brand-deep/10">
                <td className="py-3">
                  <Link href={`${listHref}/${row.id}`} className="text-brand-teal">{presentText(locale, row.name)}</Link>
                  <div className="text-xs text-brand-deep/45">{presentText(locale, row.provider)}</div>
                </td>
                {columns.type ? <td>{row.scope === "nationwide" ? (en ? "Nationwide" : "全台") : en ? "Campus" : "校園"}</td> : null}
                {columns.school ? <td>{presentText(locale, row.school) || "—"}</td> : null}
                {columns.status ? <td>{label(row.status)}</td> : null}
                {columns.created ? <td>{row.createdAt}</td> : null}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
