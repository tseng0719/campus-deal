"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { toggleCampusFavorite } from "@/app/campus-life/actions";
import { toggleOfferFavorite } from "@/app/student/member-actions";
import { EmptyState, FilterChips, StudentHeading } from "@/components/student/StudentUi";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { presentText } from "@/lib/i18n/to-english";

export type FavoriteCard = {
  kind: "offer" | "campus";
  id: string;
  href: string;
  name: string;
  nameEn: string;
  category: string;
  categoryEn: string;
  school: string;
  schoolEn: string;
  expired: boolean;
  expiringSoon?: boolean;
  discount?: string;
};

export function FavoritesBoard({ items }: { items: FavoriteCard[] }) {
  const { locale } = useLocale();
  const en = locale === "en";
  const [rows, setRows] = useState(items);
  const [kind, setKind] = useState<"all" | "offer" | "campus">("all");
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");

  const label = (item: FavoriteCard) => ({
    name: presentText(en ? "en" : "zh-TW", item.name, item.nameEn),
    category: presentText(en ? "en" : "zh-TW", item.category, item.categoryEn),
    school: presentText(en ? "en" : "zh-TW", item.school, item.schoolEn),
  });

  const categories = useMemo(
    () => [...new Set(rows.map((item) => presentText(en ? "en" : "zh-TW", item.category, item.categoryEn)).filter(Boolean))],
    [rows, en],
  );
  const activeCategory = categories.includes(category) ? category : "all";
  const needle = query.trim().toLowerCase();
  const visible = rows.filter((item) => {
    const text = label(item);
    if (kind !== "all" && item.kind !== kind) return false;
    if (activeCategory !== "all" && text.category !== activeCategory) return false;
    if (needle && !`${text.name} ${text.category} ${text.school}`.toLowerCase().includes(needle)) return false;
    return true;
  });

  async function remove(item: FavoriteCard) {
    const key = `${item.kind}-${item.id}`;
    setBusy(key);
    const result =
      item.kind === "offer"
        ? await toggleOfferFavorite(item.id)
        : await toggleCampusFavorite(item.id);
    setBusy("");
    if (result.error) {
      setMessage(presentText(en ? "en" : "zh-TW", result.error));
      return;
    }
    setRows((current) => current.filter((row) => !(row.kind === item.kind && row.id === item.id)));
    setMessage(en ? "Removed from saved." : "已取消收藏。");
  }

  return (
    <div>
      <StudentHeading title={en ? "My favorites" : "我的收藏"} />
      {rows.length ? (
        <>
          <FilterChips
            value={kind}
            onChange={setKind}
            options={[
              { value: "all", label: en ? "All" : "全部", count: rows.length },
              { value: "offer", label: en ? "Offers" : "優惠", count: rows.filter((row) => row.kind === "offer").length },
              { value: "campus", label: en ? "Campus" : "校園", count: rows.filter((row) => row.kind === "campus").length },
            ]}
          />
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={en ? "Search saved items" : "搜尋收藏"}
              aria-label={en ? "Search saved items" : "搜尋收藏"}
              className="min-w-0 flex-1 rounded-full bg-brand-surface px-4 py-2 text-sm outline-none"
            />
            {categories.length > 1 ? (
              <select
                value={activeCategory}
                onChange={(event) => setCategory(event.target.value)}
                aria-label={en ? "Category" : "分類"}
                className="rounded-full bg-brand-surface px-4 py-2 text-sm outline-none"
              >
                <option value="all">{en ? "All categories" : "所有分類"}</option>
                {categories.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            ) : null}
          </div>
        </>
      ) : null}
      {message ? <p className="mt-4 text-sm text-brand-deep/70" role="status">{message}</p> : null}
      {visible.length ? (
        <ul className="mt-4">
          {visible.map((item) => {
            const text = label(item);
            const key = `${item.kind}-${item.id}`;
            return (
              <li key={key} className="flex flex-col gap-3 border-b border-brand-deep/8 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <Link href={item.href} className="font-serif text-lg text-brand-deep hover:text-brand-teal">
                    {text.name}
                  </Link>
                  <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-brand-muted">
                    <span className="page-chip bg-brand-mint text-brand-deep">
                      {item.kind === "offer" ? (en ? "Offer" : "優惠") : en ? "Campus" : "校園"}
                    </span>
                    <span>{[text.category, text.school, item.discount].filter(Boolean).join(" · ")}</span>
                    {item.expired ? (
                      <span className="page-chip bg-brand-deep/10 text-brand-deep">{en ? "Expired" : "已過期"}</span>
                    ) : item.expiringSoon ? (
                      <span className="page-chip bg-brand-coral text-white">{en ? "Ending soon" : "即將結束"}</span>
                    ) : null}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busy === key}
                  onClick={() => remove(item)}
                  className="shrink-0 self-start rounded-full bg-brand-peach/40 px-3 py-1.5 text-sm text-brand-coral hover:bg-brand-peach/70 disabled:opacity-50 sm:self-auto"
                >
                  {en ? "Remove" : "取消收藏"}
                </button>
              </li>
            );
          })}
        </ul>
      ) : rows.length ? (
        <EmptyState text={en ? "Nothing matches this filter." : "這個篩選下沒有收藏。"} />
      ) : (
        <EmptyState
          text={en ? "Save offers or campus resources to find them here." : "收藏喜歡的優惠或校園資源，之後可以在這裡快速找到。"}
          href="/offers"
          action={en ? "Browse offers" : "去逛逛優惠"}
        />
      )}
    </div>
  );
}
