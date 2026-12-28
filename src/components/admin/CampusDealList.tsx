"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { StatusBadge } from "@/components/admin/FormParts";

export type CampusDealListItem = {
  id: string;
  nameZh: string;
  status: string;
  categoryNameZh: string;
  verifiedAt: string;
  hasMap: boolean;
};

type Filter = "all" | "published" | "draft" | "archived";

const tabs: { key: Filter; label: string }[] = [
  { key: "all", label: "全部" },
  { key: "published", label: "已發布" },
  { key: "draft", label: "草稿" },
  { key: "archived", label: "封存" },
];

export function CampusDealList({
  items,
  activeId,
  schoolId,
}: {
  items: CampusDealListItem[];
  activeId: string | null;
  schoolId?: string;
}) {
  const schoolQuery = schoolId ? `school=${schoolId}` : "";
  const base = schoolId ? "/super-admin/campus-explore" : "/admin/campus-explore";
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<"name" | "status" | "category">("name");
  const [columns, setColumns] = useState({ status: true, category: true, map: true, verified: true });

  const counts = useMemo(() => {
    const c: Record<Filter, number> = { all: items.length, published: 0, draft: 0, archived: 0 };
    for (const item of items) {
      if (item.status === "published" || item.status === "draft" || item.status === "archived") {
        c[item.status] += 1;
      }
    }
    return c;
  }, [items]);

  const visible = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = items.filter((item) => {
      if (filter !== "all" && item.status !== filter) return false;
      if (!needle) return true;
      return `${item.nameZh} ${item.categoryNameZh}`.toLowerCase().includes(needle);
    });
    return [...list].sort((a, b) => {
      if (sort === "status") return a.status.localeCompare(b.status);
      if (sort === "category") return a.categoryNameZh.localeCompare(b.categoryNameZh, "zh-Hant");
      return a.nameZh.localeCompare(b.nameZh, "zh-Hant");
    });
  }, [items, q, filter, sort]);

  return (
    <div className="border border-brand-deep/15 bg-brand-cream">
      <div className="space-y-3 border-b-2 border-brand-deep/10 p-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-serif text-lg text-brand-ink">
            現有優惠 <span className="text-sm text-brand-muted">{items.length}</span>
          </h2>
          <Link
            href={schoolQuery ? `${base}?${schoolQuery}` : base}
            className="bg-brand-deep px-3 py-1.5 text-sm text-brand-cream hover:bg-brand-teal"
          >
            ＋ 新增
          </Link>
        </div>
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="搜尋標題或分類"
          aria-label="搜尋優惠"
          className="w-full border border-brand-deep/20 bg-white px-3 py-2 text-sm outline-none focus:border-brand-deep"
        />
        <div className="flex flex-wrap items-center gap-2">
          <label className="text-xs text-brand-muted">
            排序
            <select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} className="ml-1 border border-brand-deep/20 bg-white px-2 py-1 text-xs text-brand-deep">
              <option value="name">名稱</option>
              <option value="status">狀態</option>
              <option value="category">分類</option>
            </select>
          </label>
          <details className="text-xs text-brand-deep">
            <summary className="cursor-pointer">顯示欄位</summary>
            <div className="mt-2 flex flex-wrap gap-2">
              {([
                ["status", "狀態"],
                ["category", "分類"],
                ["map", "地圖"],
                ["verified", "查證"],
              ] as const).map(([key, label]) => (
                <label key={key} className="inline-flex items-center gap-1">
                  <input
                    type="checkbox"
                    checked={columns[key]}
                    onChange={(e) => setColumns((current) => ({ ...current, [key]: e.target.checked }))}
                  />
                  {label}
                </label>
              ))}
            </div>
          </details>
        </div>
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="狀態篩選">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={filter === tab.key}
              onClick={() => setFilter(tab.key)}
              className={`px-2.5 py-1 text-xs ${
                filter === tab.key
                  ? "bg-brand-deep text-brand-cream"
                  : "bg-brand-deep/8 text-brand-deep hover:bg-brand-deep/15"
              }`}
            >
              {tab.label} {counts[tab.key]}
            </button>
          ))}
        </div>
      </div>

      <ul className="max-h-[70vh] divide-y divide-brand-deep/10 overflow-y-auto">
        {visible.map((item) => {
          const active = item.id === activeId;
          return (
            <li key={item.id}>
              <Link
                href={`${base}?edit=${item.id}${schoolQuery ? `&${schoolQuery}` : ""}`}
                aria-current={active ? "true" : undefined}
                className={`block px-4 py-3 transition-colors ${
                  active
                    ? "border-l-4 border-brand-deep bg-brand-mint/50"
                    : "border-l-4 border-transparent hover:bg-brand-mint/25"
                }`}
              >
                <p className="text-sm font-medium leading-snug text-brand-ink">
                  {item.nameZh}
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-brand-muted">
                  {columns.status ? <StatusBadge status={item.status} /> : null}
                  {columns.category ? <span>{item.categoryNameZh || "未分類"}</span> : null}
                  {columns.map && item.hasMap ? <span aria-label="有地圖">· 地圖</span> : null}
                  {columns.verified ? <span>· 查證 {item.verifiedAt || "—"}</span> : null}
                </div>
              </Link>
            </li>
          );
        })}
        {!visible.length ? (
          <li className="px-4 py-8 text-sm text-brand-muted">
            {items.length
              ? "沒有符合條件的優惠。"
              : "尚無校園優惠。請從右側新增，先存成草稿，查證完成再發布。"}
          </li>
        ) : null}
      </ul>
    </div>
  );
}
