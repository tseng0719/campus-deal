"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { toggleCampusFavorite } from "@/app/campus-life/actions";
import { toggleOfferFavorite } from "@/app/student/member-actions";
import { useLocale } from "@/lib/i18n/LocaleProvider";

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
};

export function FavoritesBoard({ items }: { items: FavoriteCard[] }) {
  const { locale } = useLocale();
  const en = locale === "en";
  const [rows, setRows] = useState(items);
  const [category, setCategory] = useState("all");
  const [school, setSchool] = useState("all");
  const [message, setMessage] = useState("");

  const categories = useMemo(
    () => [...new Set(rows.map((item) => (en ? item.categoryEn || item.category : item.category)).filter(Boolean))],
    [rows, en],
  );
  const schools = useMemo(
    () => [...new Set(rows.map((item) => (en ? item.schoolEn || item.school : item.school)).filter(Boolean))],
    [rows, en],
  );
  const visible = rows.filter((item) => {
    const categoryLabel = en ? item.categoryEn || item.category : item.category;
    const schoolLabel = en ? item.schoolEn || item.school : item.school;
    if (category !== "all" && categoryLabel !== category) return false;
    if (school !== "all" && schoolLabel !== school) return false;
    return true;
  });

  async function remove(item: FavoriteCard) {
    const result =
      item.kind === "offer"
        ? await toggleOfferFavorite(item.id)
        : await toggleCampusFavorite(item.id);
    if (result.error) {
      setMessage(result.error);
      return;
    }
    setRows((current) => current.filter((row) => !(row.kind === item.kind && row.id === item.id)));
    setMessage(en ? "Removed from saved." : "已取消收藏。");
  }

  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">{en ? "My favorites" : "我的收藏"}</h1>
      <p className="mt-2 text-sm text-brand-deep/60">
        {en
          ? "Nationwide offers and campus resources you saved."
          : "包含全台學生優惠，以及各校福利與學習資源。"}
      </p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <select value={category} onChange={(event) => setCategory(event.target.value)} className="rounded-full bg-brand-surface px-4 py-2 text-sm outline-none">
          <option value="all">{en ? "All categories" : "所有分類"}</option>
          {categories.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
        <select value={school} onChange={(event) => setSchool(event.target.value)} className="rounded-full bg-brand-surface px-4 py-2 text-sm outline-none">
          <option value="all">{en ? "All schools" : "所有學校"}</option>
          {schools.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </div>
      <ul className="mt-6 space-y-3">
        {visible.map((item) => (
          <li key={`${item.kind}-${item.id}`} className="flex flex-col gap-3 border-b border-brand-deep/8 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <Link href={item.href} className="font-serif text-lg text-brand-deep hover:text-brand-teal">
                {en ? item.nameEn || item.name : item.name}
              </Link>
              <p className="mt-1 text-sm text-brand-muted">
                <span className="page-chip bg-brand-mint text-brand-deep">
                  {item.kind === "offer" ? (en ? "Offer" : "優惠") : (en ? "Campus" : "校園")}
                </span>
                <span className="ml-2">
                  {en ? item.categoryEn || item.category : item.category}
                  {item.school ? ` · ${en ? item.schoolEn || item.school : item.school}` : ""}
                </span>
              </p>
              {item.expired ? (
                <span className="mt-2 inline-block bg-brand-coral px-2 py-0.5 text-xs font-semibold text-white">
                  {en ? "Expired" : "已過期"}
                </span>
              ) : null}
            </div>
            <button type="button" onClick={() => remove(item)} className="rounded-full bg-brand-peach/40 px-3 py-1.5 text-sm font-semibold text-brand-coral hover:bg-brand-peach/70">
              {en ? "Remove" : "取消收藏"}
            </button>
          </li>
        ))}
        {!visible.length ? (
          <li className="py-8 text-center text-sm text-brand-muted">{en ? "Nothing saved in this filter." : "這個篩選下沒有收藏。"}</li>
        ) : null}
      </ul>
      {message ? <p className="mt-4 text-sm text-brand-deep/70">{message}</p> : null}
    </div>
  );
}
