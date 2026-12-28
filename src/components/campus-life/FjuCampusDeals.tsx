"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useMemo } from "react";
import { CampusWeather } from "@/components/campus-life/CampusWeather";
import { ImageWithFallback } from "@/components/ui/ImageWithFallback";
import {
  categorySticker,
  coverObjectPosition,
  isContainedCover,
  resolveDealCover,
} from "@/lib/campus-deal-media";
import { illustrationForCategorySlug } from "@/lib/illustrations";
import {
  localizeCampusCategory,
  localizeCampusDeal,
  localizeOffer,
} from "@/lib/i18n/localize";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { presentText } from "@/lib/i18n/to-english";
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
  featured = false,
}: {
  item: CampusExploreItem;
  href: string;
  featuredLabel?: string;
  featured?: boolean;
}) {
  const { locale } = useLocale();
  const L = localizeCampusDeal(item, locale);
  const cover = resolveDealCover({
    slug: item.slug,
    categorySlug: item.categorySlug,
    coverImageUrl: item.coverImageUrl,
    nameZh: item.nameZh,
    summaryZh: item.summaryZh,
  });
  const libraryRecord =
    item.sourceKind === "official_library" ||
    item.sourceKind === "student_submission";
  const title = libraryRecord ? L.name : L.brand || L.name;

  if (featured) {
    return (
      <article>
        <Link
          href={href}
          className="group grid items-center gap-6 border-b border-brand-deep/8 pb-8 md:grid-cols-[1.05fr_0.95fr]"
        >
          <span className="relative aspect-[5/4] overflow-hidden organic-arch bg-brand-mint/20 md:min-h-[18rem]">
            <ImageWithFallback
              src={cover}
              fallbackSrc={illustrationForCategorySlug(item.categorySlug || "life")}
              alt=""
              fill
              className={
                isContainedCover(cover)
                  ? "object-contain p-6"
                  : `object-cover ${coverObjectPosition(cover)}`
              }
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          </span>
          <span>
            {featuredLabel ? (
              <span className="page-chip bg-brand-butter/80 text-brand-deep">
                {featuredLabel}
              </span>
            ) : null}
            <span className="mt-3 block font-wenkai text-3xl leading-snug tracking-wide text-brand-ink group-hover:text-brand-teal md:text-4xl">
              {title}
            </span>
            {L.discountLabel ? (
              <span className="mt-3 inline-flex rounded-full bg-brand-butter/75 px-4 py-1.5 text-sm text-brand-deep">
                {L.discountLabel}
              </span>
            ) : null}
            <span className="mt-3 block text-base leading-7 text-brand-muted">
              {L.summary}
            </span>
          </span>
        </Link>
      </article>
    );
  }

  return (
    <article>
      <Link
        href={href}
        className="group grid grid-cols-[6.5rem_1fr] items-center gap-4 border-b border-brand-deep/8 py-4 md:grid-cols-[7.5rem_1fr]"
      >
        <span className="relative aspect-square overflow-hidden rounded-full bg-brand-mint/20">
          <ImageWithFallback
            src={cover}
            fallbackSrc={illustrationForCategorySlug(item.categorySlug || "life")}
            alt=""
            fill
            className={
              isContainedCover(cover)
                ? "object-contain p-3"
                : `object-cover ${coverObjectPosition(cover)}`
            }
            sizes="120px"
          />
        </span>
        <span>
          {item.subcategoryNameZh ? (
            <span className="page-chip mb-1 bg-brand-mint/40 text-brand-deep">
              {presentText(locale, item.subcategoryNameZh, item.subcategoryNameEn)}
            </span>
          ) : null}
          <span className="block font-wenkai text-xl leading-snug tracking-wide text-brand-ink group-hover:text-brand-teal">
            {title}
          </span>
          {L.discountLabel ? (
            <span className="mt-1 inline-flex rounded-full bg-brand-sage/25 px-3 py-1 text-sm text-brand-deep">
              {L.discountLabel}
            </span>
          ) : null}
          <span className="mt-2 block line-clamp-2 text-sm leading-6 text-brand-muted">
            {L.summary}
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
  const isFju = slug === "fju";
  const heroTitle = isFju
    ? t.heroTitle
    : locale === "en"
      ? `${presentText(locale, university.nameZh, university.nameEn)} benefits`
      : `${university.nameZh}校園福利`;
  const heroEn = isFju
    ? t.heroEn
    : `${slug.toUpperCase()} CAMPUS GUIDE`;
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
        <section className="border-b border-brand-deep/8 bg-brand-cream">
          <div className="mx-auto grid max-w-[1120px] items-center gap-6 px-4 py-10 md:grid-cols-[1.2fr_0.8fr] md:px-8">
            <div>
              <p className="text-sm tracking-[0.16em] text-brand-teal">
                <Link href="/campus-life" className="hover:text-brand-deep hover:underline">
                  {t.crumb}
                </Link>
                <span className="mx-2 opacity-40">/</span>
                {presentText(locale, university.nameZh, university.nameEn)}
              </p>
              <p className="mt-3 inline-block bg-brand-butter/50 px-2 py-0.5 font-display text-xs tracking-[0.18em] text-brand-deep">
                {heroEn}
              </p>
              <h1 className="mt-2 font-wenkai text-4xl leading-tight tracking-wide text-brand-deep md:text-5xl">
                {heroTitle}
              </h1>
              <p className="mt-2 max-w-xl text-base leading-7 text-brand-muted">
                {t.heroLead}
              </p>
              <p className="mt-3 inline-flex bg-brand-mint/30 px-2 py-1 text-sm text-brand-deep">
                {t.catalogHint(allItems.length, updatedAt)}
              </p>
            </div>
            <CampusWeather universitySlug={slug} />
          </div>
        </section>
      ) : (
        <section className="border-b border-brand-deep/8 bg-brand-cream">
          <div className="mx-auto flex min-h-[180px] max-w-[1120px] items-center justify-between gap-6 px-4 py-10 md:px-8">
            <div className="min-w-0">
              <p className="text-sm tracking-[0.14em] text-brand-teal">
                <Link href={`/campus-life/${slug}`} className="hover:text-brand-deep hover:underline">
                  {heroTitle}
                </Link>
                <span className="mx-2 opacity-40">/</span>
                {heroEn}
              </p>
              <h1 className="mt-2 font-wenkai text-4xl tracking-wide text-brand-deep md:text-5xl">
                {activeCategory
                  ? localizeCampusCategory(activeCategory, locale)
                  : t.listTitle}
              </h1>
              <p className="mt-2 text-base text-brand-muted">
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
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <nav
            aria-label={locale === "en" ? "Categories" : "分類"}
            className="flex min-w-0 flex-wrap items-center gap-2"
          >
            <Link
              href={hrefFor(slug, { q: filters.q })}
              className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-base font-semibold ${
                !filters.category
                  ? "bg-brand-butter text-brand-deep"
                  : "bg-brand-mint/60 text-brand-deep hover:bg-brand-mint"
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
                  className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-base font-semibold ${
                    active
                      ? "bg-brand-deep text-brand-cream"
                      : "bg-brand-mint/60 text-brand-deep hover:bg-brand-mint"
                  }`}
                >
                  <ImageWithFallback
                    src={categorySticker(category.slug)}
                    fallbackSrc="/campus/fju/stickers/coupon.png"
                    alt=""
                    width={22}
                    height={22}
                    className="h-5 w-5 object-contain"
                  />
                  {localizeCampusCategory(category, locale)}
                </Link>
              );
            })}
          </nav>
          <form
            onSubmit={onSearch}
            className="flex w-full max-w-sm items-center gap-2"
          >
            <label className="min-w-0 flex-1">
              <span className="sr-only">{t.search}</span>
              <input
                name="q"
                type="search"
                defaultValue={filters.q ?? ""}
                placeholder={t.search}
                className="w-full rounded-full bg-brand-surface px-4 py-2 text-base outline-none placeholder:text-brand-muted/70"
              />
            </label>
            <button type="submit" className="rounded-full bg-brand-coral px-4 py-2 text-sm font-semibold text-white">
              {locale === "en" ? "Go" : "搜尋"}
            </button>
          </form>
        </div>

        {filters.category === "learning" && subcategories.length ? (
          <nav
            aria-label={locale === "en" ? "Research topics" : "研究福利次分類"}
            className="mt-4 flex flex-wrap gap-2"
          >
            <Link
              href={hrefFor(slug, { category: "learning", q: filters.q })}
              className={`rounded-full px-3 py-1.5 text-sm font-semibold ${
                !filters.topic
                  ? "bg-brand-butter text-brand-deep"
                  : "bg-brand-sage/15 text-brand-deep"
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
                className={`rounded-full px-3 py-1.5 text-sm font-semibold ${
                  filters.topic === topic.slug
                    ? "bg-brand-deep text-brand-cream"
                    : "bg-brand-sage/15 text-brand-deep"
                }`}
              >
                {presentText(locale, topic.nameZh, topic.nameEn)}
              </Link>
            ))}
          </nav>
        ) : null}

        <section className="mt-7">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-wenkai text-3xl tracking-wide">{t.listTitle}</h2>
            <p className="page-chip bg-brand-mint text-brand-deep">{items.length}</p>
          </div>

          {items.length ? (
            <div className="mt-6">
              {items.map((item, index) => (
                <DealEntry
                  key={item.id}
                  item={item}
                  href={dealHref(slug, item.slug)}
                  featured={!isCategoryPage && index === 0}
                  featuredLabel={
                    !isCategoryPage && item.slug === FEATURED_SLUG
                      ? t.featured
                      : undefined
                  }
                />
              ))}
            </div>
          ) : (
            <p className="mt-6 py-8 text-center text-base text-brand-muted">{t.empty}</p>
          )}
        </section>
      </div>

        <section className="border-t border-brand-deep/8 bg-brand-mint/20">
        <div className="mx-auto max-w-[1120px] px-4 py-8 md:px-8">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-wenkai text-3xl tracking-wide">{t.nationalTitle}</h2>
            <Link
              href={`/offers?source=admin_curated${
                filters.category ? `&category=${filters.category}` : ""
              }`}
              className="rounded-full bg-brand-deep px-4 py-1.5 text-sm font-semibold tracking-wide text-brand-cream hover:bg-brand-teal"
            >
              {t.viewAll} →
            </Link>
          </div>
          {offers.length ? (
            <ul className="mt-5 divide-y divide-brand-deep/8">
              {offers.slice(0, 6).map((offer) => {
                const O = localizeOffer(offer, locale);
                return (
                  <li key={offer.id}>
                    <Link
                      href={`/offers/${offer.slug}`}
                      className="flex flex-col py-4 hover:text-brand-teal"
                    >
                      <span className="font-wenkai text-xl leading-snug">
                        {O.title}
                      </span>
                      {O.discountLabel ? (
                        <span className="mt-2 inline-flex w-fit rounded-full bg-brand-butter/70 px-3 py-1 text-sm text-brand-deep">
                          {O.discountLabel}
                        </span>
                      ) : null}
                      <span className="mt-2 line-clamp-2 text-sm leading-6 text-brand-muted">
                        {O.summary}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-4 text-base text-brand-muted">
              {t.noNational}
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
