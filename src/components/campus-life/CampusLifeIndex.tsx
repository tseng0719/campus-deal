"use client";

import Link from "next/link";
import { TaiwanCampusMap } from "@/components/campus-life/TaiwanCampusMap";
import type { CampusSearchHit } from "@/lib/data/campus-explore";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { localizeCampusDeal, localizePlace } from "@/lib/i18n/localize";
import { isOpenRegion } from "@/lib/taiwan-counties";
import type { University } from "@/lib/types";

const copy = {
  "zh-TW": {
    title: "校園優惠",
    lead: "雙北大學校園公開學生權益與福利入口。只收錄可對照官方來源的資訊，不做觀光導覽、不虛構商家折扣。",
    notice: "目前僅開放雙北（台北市、新北市）學校",
    noticeDetail: "其他縣市的學校尚未收錄，之後會陸續擴充。",
    searchLabel: "搜尋校園資訊",
    searchPlaceholder: "輸入學校名稱或關鍵字，例如：圖書館、體育館、健康中心",
    searchButton: "搜尋",
    clear: "清除",
    open: "已開放",
    schools: "學校",
    infoResults: "校園資訊",
    noSchools: "沒有符合的學校。",
    noInfo: "沒有符合的校園資訊。",
    noResultsHint: "請換個關鍵字，或確認是否為雙北學校。",
    resultsFor: (q: string) => `「${q}」的搜尋結果`,
    infoCount: (n: number) => `共 ${n} 筆`,
    empty: "尚無已開放學校。",
    status: "Open",
    viewDeal: "查看",
  },
  en: {
    title: "Campus Deals",
    lead: "Verified public student benefits across dual-Taipei universities. We only list information you can check against official sources—no tourist guides, no invented merchant discounts.",
    notice: "Currently only Taipei City and New Taipei City universities are available",
    noticeDetail: "Schools in other cities are not listed yet; we will expand later.",
    searchLabel: "Search campus info",
    searchPlaceholder: "School name or keyword, e.g. library, gym, health center",
    searchButton: "Search",
    clear: "Clear",
    open: "Open now",
    schools: "Schools",
    infoResults: "Campus info",
    noSchools: "No matching schools.",
    noInfo: "No matching campus info.",
    noResultsHint: "Try another keyword, or check that the school is in Taipei / New Taipei.",
    resultsFor: (q: string) => `Results for "${q}"`,
    infoCount: (n: number) => `${n} found`,
    empty: "No campus is open yet.",
    status: "Open",
    viewDeal: "View",
  },
} as const;

function matchesSchool(university: University, needle: string) {
  const q = needle.trim().toLowerCase();
  if (!q) return true;
  return [
    university.nameZh,
    university.nameEn,
    university.city,
    university.region,
    university.slug,
    university.areaLabelZh,
    university.areaLabelEn,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase()
    .includes(q);
}

export function CampusLifeIndex({
  universities,
  query = "",
  hits = [],
}: {
  universities: University[];
  query?: string;
  hits?: CampusSearchHit[];
}) {
  const { locale } = useLocale();
  const t = copy[locale];
  const searching = query.length > 0;
  const open = universities.filter(
    (u) =>
      u.exploreOpen &&
      isOpenRegion(u.region || u.city) &&
      matchesSchool(u, query),
  );
  const noResults = searching && open.length === 0 && hits.length === 0;

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 md:px-6 md:py-14">
      <div className="px-1 py-2">
      <p className="font-serif text-xs tracking-[0.16em] text-brand-teal">CAMPUS DEALS</p>
      <h1 className="mt-3 max-w-3xl font-serif text-4xl leading-tight text-brand-deep md:text-5xl">
        {t.title}
      </h1>
      <p className="mt-4 max-w-2xl text-base leading-8 text-brand-muted md:text-lg">
        {t.lead}
      </p>
      </div>

      <div
        role="note"
        className="status-banner mt-6 flex max-w-3xl items-start gap-3"
      >
        <span aria-hidden className="mt-0.5 text-lg leading-none">
          ⓘ
        </span>
        <div>
          <p className="font-medium text-brand-ink">{t.notice}</p>
          <p className="mt-0.5 text-sm text-brand-muted">{t.noticeDetail}</p>
        </div>
      </div>

      <form
        action="/campus-life"
        method="get"
        role="search"
        className="mt-8 flex max-w-3xl flex-col gap-3 sm:flex-row"
      >
        <label htmlFor="campus-search" className="sr-only">
          {t.searchLabel}
        </label>
        <input
          id="campus-search"
          name="q"
          type="search"
          defaultValue={query}
          key={query}
          maxLength={60}
          placeholder={t.searchPlaceholder}
          className="field-input mt-0 min-w-0 flex-1"
        />
        <div className="flex gap-3">
          <button
            type="submit"
            className="rounded-full bg-brand-deep px-6 py-3 text-brand-cream transition-colors hover:bg-brand-teal"
          >
            {t.searchButton}
          </button>
          {searching ? (
            <Link
              href="/campus-life"
              className="inline-flex items-center rounded-full px-5 py-3 text-brand-ink hover:bg-brand-sage/20"
            >
              {t.clear}
            </Link>
          ) : null}
        </div>
      </form>

      {!searching ? <TaiwanCampusMap universities={universities} /> : null}

      {searching ? (
        <p className="mt-6 font-serif text-xl text-brand-ink" aria-live="polite">
          {t.resultsFor(query)}
        </p>
      ) : null}

      {noResults ? (
        <div className="status-banner mt-8">
          <p className="text-brand-ink">{t.noInfo}</p>
          <p className="mt-1 text-sm text-brand-muted">{t.noResultsHint}</p>
        </div>
      ) : null}

      {searching && hits.length > 0 ? (
        <section className="mt-8">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="font-serif text-2xl text-brand-ink md:text-3xl">
              {t.infoResults}
            </h2>
            <p className="text-sm text-brand-muted">{t.infoCount(hits.length)}</p>
          </div>
          <ul className="mt-4 divide-y divide-brand-deep/8">
            {hits.map((hit) => {
              const L = localizeCampusDeal(hit.item, locale);
              const school =
                locale === "en" ? hit.universityNameEn : hit.universityNameZh;
              return (
                <li key={`${hit.universitySlug}-${hit.item.slug}`}>
                  <Link
                    href={`/campus-life/${hit.universitySlug}/${hit.item.slug}`}
                    className="flex flex-col gap-1 px-4 py-4 transition-colors hover:bg-brand-peach/30 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
                  >
                    <div className="min-w-0">
                      <p className="text-xs tracking-[0.12em] text-brand-teal">
                        {school}
                      </p>
                      <p className="mt-0.5 font-serif text-lg text-brand-ink">
                        {L.name}
                      </p>
                      {L.summary ? (
                        <p className="mt-0.5 line-clamp-2 text-sm text-brand-muted">
                          {L.summary}
                        </p>
                      ) : null}
                    </div>
                    <span className="shrink-0 text-sm text-brand-deep underline underline-offset-4">
                      {t.viewDeal}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      {!noResults ? (
        <section className="mt-12">
          <h2 className="font-serif text-2xl text-brand-ink md:text-3xl">
            {searching ? t.schools : t.open}
          </h2>
          <div className="mt-6 grid grid-cols-12 gap-4">
            {open.map((university) => (
              <Link
                key={university.id}
                href={`/campus-life/${university.slug}`}
                className="col-span-12 border-b border-brand-deep/8 px-1 py-5 hover:text-brand-teal sm:col-span-6 lg:col-span-4"
              >
                <p className="page-chip bg-brand-mint/40 text-brand-deep uppercase">
                  {t.status}
                </p>
                <h3 className="mt-2 font-serif text-2xl text-brand-ink">
                  {locale === "en" ? university.nameEn : university.nameZh}
                </h3>
                <p className="mt-2 text-sm text-brand-muted">
                  {localizePlace(university.city, locale)}
                  {university.areaLabelZh
                    ? ` · ${
                        locale === "en"
                          ? university.areaLabelEn || university.areaLabelZh
                          : university.areaLabelZh
                      }`
                    : ""}
                </p>
              </Link>
            ))}
            {!open.length ? (
              <p className="col-span-12 text-brand-muted">
                {searching ? t.noSchools : t.empty}
              </p>
            ) : null}
          </div>
        </section>
      ) : null}
    </div>
  );
}
