"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useMemo } from "react";
import { ImageWithFallback } from "@/components/ui/ImageWithFallback";
import {
  categorySticker,
  coverObjectPosition,
  isContainedCover,
  resolveDealCover,
} from "@/lib/campus-deal-media";
import {
  localizeCampusCategory,
  localizeCampusDeal,
  localizeOffer,
} from "@/lib/i18n/localize";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import type {
  CampusExploreCategory,
  CampusExploreSubcategory,
  CampusExploreItem,
  Offer,
  University,
} from "@/lib/types";

type FjuCampusDealsProps = {
  university: University;
  categories: CampusExploreCategory[];
  subcategories?: CampusExploreSubcategory[];
  items: CampusExploreItem[];
  allItems: CampusExploreItem[];
  offers: Offer[];
  filters: { category?: string; topic?: string; q?: string };
};

const FEATURED_SLUG = "fju-freedge";

const copy = {
  "zh-TW": {
    crumb: "校園優惠",
    heroTitle: "輔大好康日常",
    heroEn: "FJU STUDENT GUIDE",
    heroLead: "把能查證的校園福利與學生折扣，收成一本生活雜誌。",
    catalogHint: (n: number, date: string) => `收錄 ${n} 則 · 更新 ${date}`,
    all: "全部",
    search: "搜尋關鍵字",
    featured: "本期",
    listTitle: "校園好康",
    nationalTitle: "全國學生優惠",
    viewAll: "查看全部",
    empty: "這個條件下尚無已上架的學生優惠。",
    detail: "詳細資訊",
    categoryLead: "這個分類裡已查證的學生優惠。",
    noNational: "這個分類目前沒有全國學生優惠。",
  },
  en: {
    crumb: "Campus Deals",
    heroTitle: "FJU Daily Deals",
    heroEn: "FJU STUDENT GUIDE",
    heroLead: "Verified campus benefits and student discounts, set like a magazine index.",
    catalogHint: (n: number, date: string) => `${n} deals · Updated ${date}`,
    all: "All",
    search: "Search",
    featured: "Pick",
    listTitle: "Campus deals",
    nationalTitle: "Nationwide deals",
    viewAll: "View all",
    empty: "No published student deals for this filter.",
    detail: "Details",
    categoryLead: "Verified student deals in this category.",
    noNational: "No nationwide deals in this category yet.",
  },
} as const;

function hrefFor(
  slug: string,
  next: { category?: string; topic?: string; q?: string },
) {
  const params = new URLSearchParams();
  if (next.category) params.set("category", next.category);
  if (next.topic) params.set("topic", next.topic);
  if (next.q) params.set("q", next.q);
  const q = params.toString();
  return q ? `/campus-life/${slug}?${q}` : `/campus-life/${slug}`;
}

function dealHref(uniSlug: string, dealSlug: string) {
  return `/campus-life/${uniSlug}/${dealSlug}`;
}

function latestVerified(items: CampusExploreItem[]) {
  const dates = items
    .map((item) => item.verifiedAt)
    .filter(Boolean)
    .sort();
  return dates.at(-1) || "2026-12-06";
}

function DealEntry({
  item,
  href,
  featuredLabel,
}: {
  item: CampusExploreItem;
  href: string;
  featuredLabel?: string;
}) {
  const { locale } = useLocale();
  const t = copy[locale];
  const L = localizeCampusDeal(item, locale);
  const cover = resolveDealCover({
    slug: item.slug,
    categorySlug: item.categorySlug,
    coverImageUrl: item.coverImageUrl,
  });
  const libraryRecord =
    item.sourceKind === "official_library" ||
    item.sourceKind === "student_submission";
  const title = libraryRecord ? L.name : L.brand || L.name;

  return (
    <article className="h-full border border-[var(--journal-line-soft)] bg-[var(--journal-cream)]">
      <Link href={href} className="group flex h-full flex-col">
        <span className="relative h-32 border-b border-[var(--journal-line-soft)] bg-[#f3eee4]">
          <ImageWithFallback
            src={cover}
            fallbackSrc={categorySticker(item.categorySlug || "life")}
            alt=""
            fill
            className={
              isContainedCover(cover)
                ? "object-contain p-4"
                : `object-cover ${coverObjectPosition(cover)} saturate-[0.92]`
            }
            sizes="320px"
          />
          {featuredLabel ? (
            <span className="absolute left-3 top-3 bg-[var(--journal-butter)] px-2 py-0.5 text-xs tracking-wide text-[var(--journal-ink)]">
              {featuredLabel}
            </span>
          ) : null}
        </span>
        <span className="flex flex-1 flex-col px-4 py-4">
          {item.subcategoryNameZh ? (
            <span className="mb-1 block text-xs tracking-wide text-[var(--journal-faint)]">
              {locale === "en"
                ? item.subcategoryNameEn || item.subcategoryNameZh
                : item.subcategoryNameZh}
            </span>
          ) : null}
          <span className="font-wenkai text-xl leading-snug tracking-wide text-[var(--journal-ink)] group-hover:text-[var(--journal-teal)]">
            {title}
          </span>
          {L.discountLabel ? (
            <span className="mt-2 font-display text-[1.65rem] leading-none text-[var(--journal-teal)]">
              {L.discountLabel}
            </span>
          ) : null}
          <span className="mt-3 line-clamp-2 text-sm leading-6 text-[var(--journal-muted)]">
            {L.summary}
          </span>
          <span className="mt-4 border-t border-[var(--journal-line-soft)] pt-3 text-sm tracking-wide text-[var(--journal-teal)]">
            {t.detail} →
          </span>
        </span>
      </Link>
    </article>
  );
}

export function FjuCampusDeals({
  university,
  categories,
  subcategories = [],
  items,
  allItems,
  offers,
  filters,
}: FjuCampusDealsProps) {
  const { locale } = useLocale();
  const t = copy[locale];
  const router = useRouter();
  const slug = university.slug || "fju";
  const isCategoryPage = Boolean(filters.category);

  const activeCategories = categories.filter((category) =>
    allItems.some((item) => item.categorySlug === category.slug),
  );
  const activeCategory = activeCategories.find(
    (category) => category.slug === filters.category,
  );
  const updatedAt = useMemo(() => latestVerified(allItems), [allItems]);

  function onSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const q = String(form.get("q") ?? "").trim();
    router.push(
      hrefFor(slug, {
        category: filters.category,
        topic: filters.topic,
        q: q || undefined,
      }),
    );
  }

  return (
    <div className="journal-page">
      {!isCategoryPage ? (
        <section className="relative overflow-hidden border-b border-[var(--journal-line-soft)] bg-[var(--journal-mint)]">
          <div className="pointer-events-none absolute -left-10 top-0 h-28 w-36 rounded-[48%_52%_40%_60%] bg-[var(--journal-butter)]/50" />
          <div className="relative mx-auto grid max-w-[1120px] items-center gap-4 px-4 py-6 md:grid-cols-[1.2fr_0.8fr] md:px-8">
            <div>
              <p className="text-sm tracking-[0.16em] text-[var(--journal-teal)]">
                <Link href="/campus-life" className="hover:underline">
                  {t.crumb}
                </Link>
                <span className="mx-2 opacity-40">/</span>
                {locale === "en" ? university.nameEn : university.nameZh}
              </p>
              <p className="mt-3 inline-block bg-[var(--journal-butter)] px-2 py-0.5 font-display text-xs tracking-[0.18em]">
                {t.heroEn}
              </p>
              <h1 className="mt-2 font-wenkai text-4xl leading-tight tracking-wide md:text-5xl">
                {t.heroTitle}
              </h1>
              <p className="mt-2 max-w-xl text-base leading-7 text-[var(--journal-muted)]">
                {t.heroLead}
              </p>
              <p className="mt-2 text-sm text-[var(--journal-matcha)]">
                {t.catalogHint(allItems.length, updatedAt)}
              </p>
            </div>
            <div className="relative hidden h-[168px] md:block">
              <div className="absolute right-16 top-2 h-[140px] w-[210px] overflow-hidden border border-[var(--journal-line)] bg-white">
                <ImageWithFallback
                  src="/campus/fju/hero-plaza.png"
                  fallbackSrc="/campus/fju/campus-overview.jpg"
                  alt={
                    locale === "en"
                      ? "Fu Jen Catholic University campus"
                      : "輔仁大學校園"
                  }
                  fill
                  priority
                  className="object-cover object-[50%_72%]"
                  sizes="210px"
                />
              </div>
              <ImageWithFallback
                src="/campus/fju/stickers/girl-tote.png"
                fallbackSrc="/campus/fju/stickers/girl-binoculars.png"
                alt=""
                width={120}
                height={150}
                className="absolute bottom-0 right-0 h-auto w-24"
              />
            </div>
          </div>
        </section>
      ) : (
        <section className="relative h-[180px] overflow-hidden border-b border-[var(--journal-line-soft)] bg-[var(--journal-mint)]">
          <div className="pointer-events-none absolute -right-8 -top-12 h-40 w-48 rounded-[46%_54%_58%_42%] bg-[var(--journal-butter)]/50" />
          <div className="mx-auto flex h-full max-w-[1120px] items-center justify-between gap-6 px-4 md:px-8">
            <div className="min-w-0">
              <p className="text-sm tracking-[0.14em] text-[var(--journal-teal)]">
                <Link href={`/campus-life/${slug}`} className="hover:underline">
                  {t.heroTitle}
                </Link>
                <span className="mx-2 opacity-40">/</span>
                {t.heroEn}
              </p>
              <h1 className="mt-2 font-wenkai text-4xl tracking-wide md:text-5xl">
                {activeCategory
                  ? localizeCampusCategory(activeCategory, locale)
                  : t.listTitle}
              </h1>
              <p className="mt-2 text-base text-[var(--journal-muted)]">
                {t.categoryLead}
              </p>
            </div>
            <ImageWithFallback
              src={categorySticker(filters.category || "")}
              fallbackSrc="/campus/fju/stickers/coupon.png"
              alt=""
              width={112}
              height={112}
              className="h-20 w-20 shrink-0 object-contain md:h-24 md:w-24"
            />
          </div>
        </section>
      )}

      <div className="mx-auto max-w-[1120px] px-4 py-6 md:px-8">
        <div className="flex flex-col gap-4 border-b border-[var(--journal-line)] pb-4 md:flex-row md:items-center md:justify-between">
          <nav
            aria-label={locale === "en" ? "Categories" : "分類"}
            className="flex min-w-0 flex-wrap items-center gap-x-5 gap-y-2"
          >
            <Link
              href={hrefFor(slug, { q: filters.q })}
              className={`inline-flex items-center gap-2 text-base ${
                !filters.category
                  ? "text-[var(--journal-ink)] underline decoration-[var(--journal-butter)] decoration-4 underline-offset-6"
                  : "text-[var(--journal-muted)] hover:text-[var(--journal-ink)]"
              }`}
            >
              {t.all}
            </Link>
            {activeCategories.map((category) => {
              const active = filters.category === category.slug;
              return (
                <Link
                  key={category.id}
                  href={hrefFor(slug, {
                    category: category.slug,
                    q: filters.q,
                  })}
                  className={`inline-flex items-center gap-2 text-base ${
                    active
                      ? "text-[var(--journal-ink)] underline decoration-[var(--journal-mint-deep)] decoration-4 underline-offset-6"
                      : "text-[var(--journal-muted)] hover:text-[var(--journal-ink)]"
                  }`}
                >
                  <ImageWithFallback
                    src={categorySticker(category.slug)}
                    fallbackSrc="/campus/fju/stickers/coupon.png"
                    alt=""
                    width={28}
                    height={28}
                    className="h-7 w-7 object-contain"
                  />
                  {localizeCampusCategory(category, locale)}
                </Link>
              );
            })}
          </nav>
          <form
            onSubmit={onSearch}
            className="flex w-full max-w-xs items-center gap-3 border-b border-[var(--journal-ink)] pb-1"
          >
            <label className="min-w-0 flex-1">
              <span className="sr-only">{t.search}</span>
              <input
                name="q"
                type="search"
                defaultValue={filters.q ?? ""}
                placeholder={t.search}
                className="w-full bg-transparent text-base outline-none placeholder:text-[var(--journal-faint)]"
              />
            </label>
            <button type="submit" className="text-sm text-[var(--journal-teal)]">
              {locale === "en" ? "Go" : "搜尋"}
            </button>
          </form>
        </div>

        {filters.category === "learning" && subcategories.length ? (
          <nav
            aria-label={locale === "en" ? "Research topics" : "研究福利次分類"}
            className="mt-4 flex flex-wrap gap-x-4 gap-y-2 border-b border-[var(--journal-line-soft)] pb-4"
          >
            <Link
              href={hrefFor(slug, { category: "learning", q: filters.q })}
              className={`text-sm ${
                !filters.topic
                  ? "text-[var(--journal-ink)] underline decoration-[var(--journal-butter)] decoration-4 underline-offset-4"
                  : "text-[var(--journal-muted)]"
              }`}
            >
              {locale === "en" ? "All research" : "全部研究福利"}
            </Link>
            {subcategories.map((topic) => (
              <Link
                key={topic.id}
                href={hrefFor(slug, {
                  category: "learning",
                  topic: topic.slug,
                  q: filters.q,
                })}
                className={`text-sm ${
                  filters.topic === topic.slug
                    ? "text-[var(--journal-ink)] underline decoration-[var(--journal-mint-deep)] decoration-4 underline-offset-4"
                    : "text-[var(--journal-muted)]"
                }`}
              >
                {locale === "en" ? topic.nameEn || topic.nameZh : topic.nameZh}
              </Link>
            ))}
          </nav>
        ) : null}

        <section className="mt-7">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-wenkai text-3xl tracking-wide">{t.listTitle}</h2>
            <p className="text-sm text-[var(--journal-faint)]">{items.length}</p>
          </div>

          {items.length ? (
            <div className="mt-5 grid grid-cols-[repeat(auto-fill,minmax(240px,300px))] items-stretch justify-start gap-5">
              {items.map((item) => (
                <div key={item.id}>
                  <DealEntry
                    item={item}
                    href={dealHref(slug, item.slug)}
                    featuredLabel={
                      !isCategoryPage && item.slug === FEATURED_SLUG
                        ? t.featured
                        : undefined
                    }
                  />
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-6 text-base text-[var(--journal-muted)]">{t.empty}</p>
          )}
        </section>
      </div>

      <section className="border-t border-[var(--journal-line-soft)]">
        <div className="mx-auto max-w-[1120px] px-4 py-8 md:px-8">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-wenkai text-3xl tracking-wide">{t.nationalTitle}</h2>
            <Link
              href={`/offers?source=admin_curated${
                filters.category ? `&category=${filters.category}` : ""
              }`}
              className="text-sm tracking-wide text-[var(--journal-teal)] hover:underline"
            >
              {t.viewAll} →
            </Link>
          </div>
          {offers.length ? (
            <ul className="mt-5 grid grid-cols-[repeat(auto-fill,minmax(240px,300px))] justify-start gap-5">
              {offers.slice(0, 6).map((offer) => {
                const O = localizeOffer(offer, locale);
                return (
                  <li
                    key={offer.id}
                    className="border border-[var(--journal-line-soft)] bg-[var(--journal-cream)]"
                  >
                    <Link
                      href={`/offers/${offer.slug}`}
                      className="flex h-full flex-col px-4 py-4 hover:text-[var(--journal-teal)]"
                    >
                      <span className="font-wenkai text-xl leading-snug">
                        {O.title}
                      </span>
                      {O.discountLabel ? (
                        <span className="mt-2 font-display text-[1.65rem] leading-none text-[var(--journal-coral)]">
                          {O.discountLabel}
                        </span>
                      ) : null}
                      <span className="mt-3 line-clamp-2 text-sm leading-6 text-[var(--journal-muted)]">
                        {O.summary}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-4 text-base text-[var(--journal-muted)]">
              {t.noNational}
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
