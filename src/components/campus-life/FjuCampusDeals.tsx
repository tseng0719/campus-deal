"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useMemo } from "react";
import { Clock, ExternalLink, Sparkles, Users } from "lucide-react";
import { illustrationForCategorySlug } from "@/lib/illustrations";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import type {
  CampusExploreCategory,
  CampusExploreItem,
  Offer,
  University,
} from "@/lib/types";

type FjuCampusDealsProps = {
  university: University;
  categories: CampusExploreCategory[];
  items: CampusExploreItem[];
  allItems: CampusExploreItem[];
  offers: Offer[];
  filters: { category?: string; q?: string };
};

const copy = {
  "zh-TW": {
    crumb: "校園優惠",
    heroTitle: "輔大學生優惠",
    heroEn: "FJU Student Deals",
    heroLead: "整理可確認的學生折扣與校園福利。",
    catalogHint: (n: number, date: string) =>
      `已收錄 ${n} 項校內外查證福利 · 最後更新 ${date}`,
    all: "全部",
    search: "搜尋優惠",
    listTitle: "學生優惠",
    nationalTitle: "全國學生優惠",
    viewAll: "查看全部 →",
    empty: "這個條件下尚無已上架的學生優惠。",
    publicInfo: "公開優惠",
    partner: "平台合作",
    eligibility: "適用",
    period: "期限",
    howTo: "用法",
    source: "查看官方來源",
    verified: "查證日期",
    photoCredit: "Photo by Chen Liang-Dao",
  },
  en: {
    crumb: "Campus Deals",
    heroTitle: "FJU Student Deals",
    heroEn: "FJU Student Deals",
    heroLead: "Verified student discounts and campus benefits.",
    catalogHint: (n: number, date: string) =>
      `${n} verified campus benefits · Updated ${date}`,
    all: "All",
    search: "Search deals",
    listTitle: "Student deals",
    nationalTitle: "Nationwide deals",
    viewAll: "View all →",
    empty: "No published student deals for this filter.",
    publicInfo: "Public info",
    partner: "Partner",
    eligibility: "Who",
    period: "When",
    howTo: "How",
    source: "Official source",
    verified: "Verified",
    photoCredit: "Photo by Chen Liang-Dao",
  },
} as const;

function hrefFor(slug: string, next: { category?: string; q?: string }) {
  const params = new URLSearchParams();
  if (next.category) params.set("category", next.category);
  if (next.q) params.set("q", next.q);
  const q = params.toString();
  return q ? `/campus-life/${slug}?${q}` : `/campus-life/${slug}`;
}

function offerTitle(offer: Offer, locale: "zh-TW" | "en") {
  return locale === "en" && offer.titleEn ? offer.titleEn : offer.titleZh;
}

function shortText(value: string, max = 42) {
  const text = value.trim();
  if (text.length <= max) return text;
  return `${text.slice(0, max).trim()}…`;
}

function latestVerified(items: CampusExploreItem[]) {
  const dates = items
    .map((item) => item.verifiedAt)
    .filter(Boolean)
    .sort();
  return dates.at(-1) || "2026-12-06";
}

export function FjuCampusDeals({
  university,
  categories,
  items,
  allItems,
  offers,
  filters,
}: FjuCampusDealsProps) {
  const { locale } = useLocale();
  const t = copy[locale];
  const router = useRouter();
  const slug = university.slug || "fju";

  const activeCategories = categories.filter((category) =>
    allItems.some((item) => item.categorySlug === category.slug),
  );

  const updatedAt = useMemo(() => latestVerified(allItems), [allItems]);

  function onSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const q = String(form.get("q") ?? "").trim();
    router.push(
      hrefFor(slug, {
        category: filters.category,
        q: q || undefined,
      }),
    );
  }

  return (
    <div className="journal-page">
      {/* A. Hero */}
      <section className="relative overflow-hidden">
        <div className="relative aspect-[21/9] min-h-[220px] w-full md:min-h-[320px]">
          <Image
            src="/campus/fju/hero-plaza.png"
            alt={
              locale === "en"
                ? "Fu Jen Catholic University campus"
                : "輔仁大學校園"
            }
            fill
            priority
            className="object-cover object-[50%_40%] saturate-[0.92]"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#2e2b26]/75 via-[#2e2b26]/25 to-transparent" />

          <div className="absolute inset-x-0 bottom-0 mx-auto max-w-[1100px] px-4 pb-7 md:px-6 md:pb-10">
            <p className="text-sm tracking-wide text-[#faf7f2]/80">
              <Link href="/campus-life" className="hover:text-white">
                {t.crumb}
              </Link>
              <span className="mx-2 opacity-50">/</span>
              {locale === "en" ? university.nameEn : university.nameZh}
            </p>
            <div className="mt-3 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <h1 className="font-wenkai text-3xl tracking-wide text-[#faf7f2] md:text-5xl">
                  {t.heroTitle}
                </h1>
                <p className="mt-2 font-display text-sm tracking-[0.2em] text-[#b8cfcb] md:text-base">
                  {t.heroEn}
                </p>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#faf7f2]/85">
                  {t.heroLead}
                </p>
              </div>
              <span className="inline-flex w-fit rounded-full border border-[#faf7f2]/25 bg-[#8e9775]/90 px-3.5 py-1.5 text-xs tracking-wide text-[#faf7f2] backdrop-blur-sm">
                {t.catalogHint(allItems.length, updatedAt)}
              </span>
            </div>
          </div>

          <span className="absolute bottom-3 right-3 rounded-full bg-[#faf7f2]/80 px-3 py-1 text-xs text-[#6b655c] backdrop-blur-sm md:bottom-5 md:right-6">
            {t.photoCredit}
          </span>
        </div>
      </section>

      <div className="mx-auto max-w-[1100px] px-4 py-10 md:px-6 md:py-12">
        {/* B. Filters */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            <Link
              href={hrefFor(slug, { q: filters.q })}
              className={`rounded-full px-4 py-2 text-sm tracking-wide transition-colors ${
                !filters.category
                  ? "bg-[#8e9775] text-white"
                  : "bg-[#f5f1e7] text-[#6b655c] hover:bg-[#ece6d8]"
              }`}
            >
              {t.all}
            </Link>
            {activeCategories.map((category) => (
              <Link
                key={category.id}
                href={hrefFor(slug, {
                  category: category.slug,
                  q: filters.q,
                })}
                className={`rounded-full px-4 py-2 text-sm tracking-wide transition-colors ${
                  filters.category === category.slug
                    ? "bg-[#8e9775] text-white"
                    : "bg-[#f5f1e7] text-[#6b655c] hover:bg-[#ece6d8]"
                }`}
              >
                {locale === "en"
                  ? category.nameEn || category.nameZh
                  : category.nameZh}
              </Link>
            ))}
          </div>
          <form
            onSubmit={onSearch}
            className="flex w-full max-w-xs items-center rounded-full border border-[#e6e0d4] bg-white px-4 py-2.5 shadow-[0_4px_20px_rgba(46,43,38,0.04)]"
          >
            <input
              name="q"
              type="search"
              defaultValue={filters.q ?? ""}
              placeholder={t.search}
              className="min-w-0 flex-1 bg-transparent text-sm text-[#2e2b26] outline-none placeholder:text-[#9a9286]"
            />
          </form>
        </div>

        {/* C. Local deals cards */}
        <section className="mt-12">
          <h2 className="font-wenkai text-2xl tracking-wide text-[#2e2b26] md:text-3xl">
            {t.listTitle}
          </h2>

          {items.length ? (
            <div className="mt-8 space-y-8">
              {items.map((item, index) => {
                const infoBoxes = [
                  item.eligibilityZh
                    ? {
                        icon: Users,
                        label: t.eligibility,
                        value: shortText(item.eligibilityZh, 36),
                      }
                    : null,
                  item.periodNoteZh || item.openHours
                    ? {
                        icon: Clock,
                        label: t.period,
                        value: shortText(
                          item.periodNoteZh || item.openHours,
                          40,
                        ),
                      }
                    : null,
                  item.howToUseZh || item.address
                    ? {
                        icon: Sparkles,
                        label: t.howTo,
                        value: shortText(
                          item.howToUseZh || item.address,
                          48,
                        ),
                      }
                    : null,
                ].filter(Boolean) as Array<{
                  icon: typeof Users;
                  label: string;
                  value: string;
                }>;

                return (
                  <article
                    key={item.id}
                    id={`deal-${item.slug}`}
                    className="journal-card overflow-hidden scroll-mt-28"
                  >
                    <div className="grid md:grid-cols-2">
                      <div className="relative aspect-[16/10] bg-[#f5f1e7] md:aspect-auto md:min-h-[280px]">
                        <Image
                          src={
                            item.coverImageUrl ||
                            illustrationForCategorySlug(
                              item.categorySlug || "life",
                            )
                          }
                          alt={item.brandNameZh || item.nameZh}
                          fill
                          className="object-cover saturate-[0.9]"
                          sizes="(max-width: 768px) 100vw, 50vw"
                        />
                      </div>

                      <div className="flex flex-col p-5 md:p-7">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <p className="font-display text-sm tracking-[0.16em] text-[#9a9286]">
                            No. {String(index + 1).padStart(2, "0")}
                            <span className="mx-2 text-[#e6e0d4]">·</span>
                            {item.dealKind === "partner"
                              ? t.partner
                              : t.publicInfo}
                          </p>
                          {item.discountLabel ? (
                            <span className="rounded-full bg-[#e5c1c5] px-3 py-1 text-sm tracking-wide text-[#2e2b26]">
                              {item.discountLabel}
                            </span>
                          ) : null}
                        </div>

                        <h3 className="mt-4 font-wenkai text-2xl tracking-wide text-[#2e2b26] md:text-3xl">
                          {item.brandNameZh || item.nameZh}
                        </h3>
                        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-[#6b655c] md:text-base">
                          {item.summaryZh}
                        </p>

                        {infoBoxes.length ? (
                          <div className="mt-5 grid gap-2 sm:grid-cols-3">
                            {infoBoxes.map((box) => (
                              <div
                                key={box.label}
                                className="journal-info-box px-3 py-3"
                              >
                                <p className="flex items-center gap-1.5 text-xs tracking-wide text-[#9a9286]">
                                  <box.icon
                                    className="h-3.5 w-3.5 text-[#8e9775]"
                                    strokeWidth={1.75}
                                  />
                                  {box.label}
                                </p>
                                <p className="mt-1.5 text-sm leading-relaxed text-[#2e2b26]">
                                  {box.value}
                                </p>
                              </div>
                            ))}
                          </div>
                        ) : null}

                        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-[#e6e0d4] pt-4 mt-6">
                          <p className="text-xs tracking-wide text-[#9a9286]">
                            {t.verified}{" "}
                            <span className="font-display">
                              {item.verifiedAt || updatedAt}
                            </span>
                          </p>
                          {item.sourceUrl ? (
                            <a
                              href={item.sourceUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-sm tracking-wide text-[#8e9775] transition-colors hover:text-[#2e2b26]"
                            >
                              {t.source}
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <p className="mt-8 text-[#6b655c]">{t.empty}</p>
          )}
        </section>
      </div>

      {/* D. Nationwide */}
      <section className="border-t border-[#e6e0d4] bg-[#f5f1e7]">
        <div className="mx-auto max-w-[1100px] px-4 py-12 md:px-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="font-wenkai text-2xl tracking-wide text-[#2e2b26] md:text-3xl">
              {t.nationalTitle}
            </h2>
            <Link
              href="/offers?source=admin_curated"
              className="text-sm tracking-wide text-[#8e9775] hover:text-[#2e2b26]"
            >
              {t.viewAll}
            </Link>
          </div>

          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {offers.slice(0, 6).map((offer) => (
              <li key={offer.id}>
                <Link
                  href={`/offers/${offer.slug}`}
                  className="journal-card group flex h-full flex-col p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#b8cfcb]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-wenkai text-lg leading-snug tracking-wide text-[#2e2b26] group-hover:text-[#8e9775]">
                      {offerTitle(offer, locale)}
                    </h3>
                    {offer.discountLabel ? (
                      <span className="shrink-0 rounded-full bg-[#e5c1c5]/80 px-2.5 py-1 text-xs text-[#2e2b26]">
                        {offer.discountLabel}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-[#6b655c]">
                    {offer.summaryZh}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
