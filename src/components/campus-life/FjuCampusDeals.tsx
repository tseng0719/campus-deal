"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useMemo } from "react";
import { ImageWithFallback } from "@/components/ui/ImageWithFallback";
import {
  categorySticker,
  isStickerCover,
  resolveDealCover,
  splitDiscountLabel,
} from "@/lib/campus-deal-media";
import {
  localizeCampusCategory,
  localizeCampusDeal,
  localizeOffer,
} from "@/lib/i18n/localize";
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

const FEATURED_SLUG = "fju-freedge";

const copy = {
  "zh-TW": {
    crumb: "校園優惠",
    heroTitle: "輔大好康日常",
    heroEn: "FJU STUDENT GUIDE",
    heroLead: "把能查證的校園福利與學生折扣，收成一本生活雜誌。",
    issue: "本期精選",
    catalogHint: (n: number, date: string) => `收錄 ${n} 則 · 更新 ${date}`,
    all: "全部",
    search: "搜尋關鍵字",
    featuredEyebrow: "本期好康精選",
    featuredKicker: "Editor’s Pick",
    listTitle: "更多校園好康",
    nationalTitle: "全國學生優惠",
    viewAll: "查看全部",
    empty: "這個條件下尚無已上架的學生優惠。",
    publicInfo: "公開情報",
    partner: "平台合作",
    detail: "詳細資訊",
    readMore: "閱讀詳細 →",
    categoryLead: "精選這個分類中已查證的學生優惠與校園福利。",
    noNational: "這個分類目前沒有全國學生優惠。",
  },
  en: {
    crumb: "Campus Deals",
    heroTitle: "FJU Daily Deals",
    heroEn: "FJU STUDENT GUIDE",
    heroLead: "A magazine of verified campus benefits and student discounts.",
    issue: "This issue",
    catalogHint: (n: number, date: string) => `${n} deals · Updated ${date}`,
    all: "All",
    search: "Search",
    featuredEyebrow: "Featured this issue",
    featuredKicker: "Editor’s Pick",
    listTitle: "More campus deals",
    nationalTitle: "Nationwide deals",
    viewAll: "View all",
    empty: "No published student deals for this filter.",
    publicInfo: "Public info",
    partner: "Partner",
    detail: "Details",
    readMore: "Read more →",
    categoryLead: "Verified student deals and campus benefits in this category.",
    noNational: "No nationwide deals in this category yet.",
  },
} as const;

function hrefFor(slug: string, next: { category?: string; q?: string }) {
  const params = new URLSearchParams();
  if (next.category) params.set("category", next.category);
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

function DiscountMark({ label }: { label: string }) {
  const { lead, rest } = splitDiscountLabel(label);
  return (
    <div className="text-[var(--journal-ink)]">
      <p className="magazine-discount text-4xl text-[var(--journal-teal)] md:text-5xl">
        {lead || label}
      </p>
      {rest ? (
        <p className="mt-1 text-sm tracking-wide text-[var(--journal-muted)]">
          {rest}
        </p>
      ) : null}
    </div>
  );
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
  const hasFilter = Boolean(filters.category || filters.q);
  const isCategoryPage = Boolean(filters.category);

  const activeCategories = categories.filter((category) =>
    allItems.some((item) => item.categorySlug === category.slug),
  );
  const activeCategory = activeCategories.find(
    (category) => category.slug === filters.category,
  );

  const updatedAt = useMemo(() => latestVerified(allItems), [allItems]);

  const featured = useMemo(() => {
    if (isCategoryPage) return null;
    if (hasFilter) {
      return items.find((item) => item.slug === FEATURED_SLUG) ?? null;
    }
    return allItems.find((item) => item.slug === FEATURED_SLUG) ?? null;
  }, [allItems, hasFilter, isCategoryPage, items]);

  const gridItems = useMemo(() => {
    if (!featured) return items;
    return items.filter((item) => item.id !== featured.id);
  }, [featured, items]);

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
      {/* Full brand hero on All; compact 180px header on category pages */}
      {!isCategoryPage ? (
        <section className="relative overflow-hidden border-b border-[var(--journal-line-soft)] bg-[var(--journal-mint)]">
        <div className="pointer-events-none absolute -left-16 top-8 h-48 w-48 rounded-[40%_60%_55%_45%] bg-[var(--journal-butter)]/55" />
        <div className="pointer-events-none absolute -right-10 bottom-0 h-40 w-56 rounded-[55%_45%_40%_60%] bg-[#fff8ef]/70" />

        <div className="relative mx-auto grid max-w-[1040px] items-center gap-6 px-4 py-8 md:grid-cols-[1.05fr_0.95fr] md:px-8 md:py-9">
          <div className="relative z-10">
            <p className="text-sm tracking-[0.18em] text-[var(--journal-teal)]">
              <Link href="/campus-life" className="hover:underline">
                {t.crumb}
              </Link>
              <span className="mx-2 opacity-40">/</span>
              {locale === "en" ? university.nameEn : university.nameZh}
            </p>

            <div className="mt-5 inline-block bg-[var(--journal-butter)] px-3 py-1">
              <p className="font-display text-xs tracking-[0.22em] text-[var(--journal-ink)] md:text-sm">
                {t.heroEn}
              </p>
            </div>

            <h1 className="mt-4 font-wenkai text-5xl leading-[1.1] tracking-wide text-[var(--journal-ink)] md:text-6xl lg:text-7xl">
              {t.heroTitle}
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--journal-muted)] md:text-lg">
              {t.heroLead}
            </p>
            <p className="mt-5 text-sm tracking-wide text-[var(--journal-matcha)]">
              {t.catalogHint(allItems.length, updatedAt)}
            </p>
          </div>

          <div className="relative h-[260px] md:h-[290px]">
            <div className="magazine-hero-blob absolute inset-3 md:inset-4" />
            <div className="magazine-photo-frame absolute left-[8%] top-[12%] h-[58%] w-[62%] overflow-hidden md:left-[10%] md:top-[10%]">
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
                className="object-cover object-[50%_72%] saturate-[0.92]"
                sizes="(max-width: 768px) 70vw, 36vw"
              />
            </div>
            <div className="absolute bottom-[4%] right-[2%] z-10 w-[46%] max-w-[220px] md:right-[0%] md:w-[48%]">
              <ImageWithFallback
                src="/campus/fju/stickers/girl-tote.png"
                fallbackSrc="/campus/fju/stickers/girl-binoculars.png"
                alt=""
                width={280}
                height={320}
                className="h-auto w-full drop-shadow-sm"
              />
            </div>
            <div className="absolute left-[4%] bottom-[10%] z-10 w-16 md:w-20">
              <ImageWithFallback
                src="/campus/fju/stickers/melonpan.png"
                fallbackSrc="/campus/fju/stickers/coupon.png"
                alt=""
                width={96}
                height={96}
                className="h-auto w-full"
              />
            </div>
          </div>
        </div>
        </section>
      ) : (
        <section className="relative h-[180px] overflow-hidden border-b border-[var(--journal-line-soft)] bg-[var(--journal-mint)]">
          <div className="pointer-events-none absolute -right-10 -top-14 h-44 w-52 rounded-[46%_54%_58%_42%] bg-[var(--journal-butter)]/55" />
          <div className="mx-auto flex h-full max-w-[1040px] items-center justify-between gap-6 px-4 md:px-8">
            <div className="min-w-0">
              <p className="text-sm tracking-[0.16em] text-[var(--journal-teal)]">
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
              <p className="mt-2 line-clamp-1 text-sm text-[var(--journal-muted)] md:text-base">
                {t.categoryLead}
              </p>
            </div>
            <ImageWithFallback
              src={categorySticker(filters.category || "")}
              fallbackSrc="/campus/fju/stickers/coupon.png"
              alt=""
              width={128}
              height={128}
              className="h-24 w-24 shrink-0 object-contain md:h-28 md:w-28"
            />
          </div>
        </section>
      )}

      <div className="mx-auto max-w-[1040px] px-4 py-7 md:px-8 md:py-8">
        {/* Category illustration rail + search */}
        <div className="flex flex-col gap-6 border-b border-[var(--journal-line-soft)] pb-8 lg:flex-row lg:items-end lg:justify-between">
          <nav aria-label={locale === "en" ? "Categories" : "分類"} className="min-w-0 flex-1">
            <div className="magazine-cat-rail">
              <Link
                href={hrefFor(slug, { q: filters.q })}
                className={`group flex flex-col items-center gap-2 px-2 py-2 text-center transition-opacity ${
                  !filters.category ? "opacity-100" : "opacity-55 hover:opacity-100"
                }`}
              >
                <span
                  className={`flex h-16 w-16 items-center justify-center border border-[var(--journal-line-soft)] bg-[var(--journal-cream)] ${
                    !filters.category ? "bg-[var(--journal-butter)]" : ""
                  }`}
                >
                  <ImageWithFallback
                    src="/campus/fju/stickers/coupon.png"
                    fallbackSrc="/campus/fju/stickers/blob-yellow.png"
                    alt=""
                    width={48}
                    height={48}
                    className="h-10 w-10 object-contain"
                  />
                </span>
                <span
                  className={`text-sm tracking-wide ${
                    !filters.category
                      ? "font-medium text-[var(--journal-ink)] underline decoration-[var(--journal-butter)] decoration-4 underline-offset-6"
                      : "text-[var(--journal-muted)]"
                  }`}
                >
                  {t.all}
                </span>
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
                    className={`group flex flex-col items-center gap-2 px-2 py-2 text-center transition-opacity ${
                      active ? "opacity-100" : "opacity-55 hover:opacity-100"
                    }`}
                  >
                    <span
                      className={`flex h-16 w-16 items-center justify-center border border-[var(--journal-line-soft)] bg-[var(--journal-cream)] ${
                        active ? "bg-[var(--journal-mint)]" : ""
                      }`}
                    >
                      <ImageWithFallback
                        src={categorySticker(category.slug)}
                        fallbackSrc="/campus/fju/stickers/coupon.png"
                        alt=""
                        width={48}
                        height={48}
                        className="h-10 w-10 object-contain"
                      />
                    </span>
                    <span
                      className={`max-w-[5.5rem] text-sm leading-snug tracking-wide ${
                        active
                          ? "font-medium text-[var(--journal-ink)] underline decoration-[var(--journal-mint-deep)] decoration-4 underline-offset-6"
                          : "text-[var(--journal-muted)]"
                      }`}
                    >
                      {localizeCampusCategory(category, locale)}
                    </span>
                  </Link>
                );
              })}
            </div>
          </nav>

          <form
            onSubmit={onSearch}
            className="flex w-full max-w-sm items-end gap-3 border-b border-[var(--journal-ink)] pb-2"
          >
            <label className="min-w-0 flex-1">
              <span className="sr-only">{t.search}</span>
              <input
                name="q"
                type="search"
                defaultValue={filters.q ?? ""}
                placeholder={t.search}
                className="w-full bg-transparent text-base text-[var(--journal-ink)] outline-none placeholder:text-[var(--journal-faint)]"
              />
            </label>
            <button
              type="submit"
              className="shrink-0 text-sm tracking-wide text-[var(--journal-teal)]"
            >
              {locale === "en" ? "Go" : "搜尋"}
            </button>
          </form>
        </div>

        {/* Featured */}
        {featured && !isCategoryPage ? (
          <section className="mt-9">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="font-display text-sm tracking-[0.2em] text-[var(--journal-teal)]">
                  {t.featuredKicker}
                </p>
                <h2 className="mt-1 font-wenkai text-3xl tracking-wide md:text-4xl">
                  {t.featuredEyebrow}
                </h2>
              </div>
              <span className="bg-[var(--journal-butter)] px-3 py-1 text-sm tracking-wide">
                {t.issue}
              </span>
            </div>

            {(() => {
              const L = localizeCampusDeal(featured, locale);
              const cover = resolveDealCover({
                slug: featured.slug,
                categorySlug: featured.categorySlug,
                coverImageUrl: featured.coverImageUrl,
              });
              return (
                <Link
                  href={dealHref(slug, featured.slug)}
                  className="mt-6 grid overflow-hidden border border-[var(--journal-line)] bg-[var(--journal-cream)] transition-colors hover:bg-white md:grid-cols-[1.15fr_0.85fr]"
                >
                  <div className="relative min-h-[220px] border-b border-[var(--journal-line)] md:min-h-[300px] md:border-b-0 md:border-r">
                    <ImageWithFallback
                      src={cover}
                      fallbackSrc={categorySticker(featured.categorySlug || "food")}
                      alt={L.brand || L.name}
                      fill
                      className={
                        isStickerCover(cover)
                          ? "object-contain p-10 saturate-[0.95]"
                          : "object-cover saturate-[0.9]"
                      }
                      sizes="(max-width: 768px) 100vw, 55vw"
                    />
                  </div>
                  <div className="flex flex-col justify-between p-6 md:p-8">
                    <div>
                      <p className="text-sm tracking-[0.16em] text-[var(--journal-faint)]">
                        {featured.dealKind === "partner"
                          ? t.partner
                          : t.publicInfo}
                      </p>
                      <h3 className="mt-3 font-wenkai text-3xl tracking-wide md:text-4xl">
                        {L.brand || L.name}
                      </h3>
                      <div className="mt-5">
                        <DiscountMark label={L.discountLabel} />
                      </div>
                      <p className="mt-5 text-base leading-relaxed text-[var(--journal-muted)] md:text-lg">
                        {L.summary}
                      </p>
                    </div>
                    <p className="mt-8 text-base tracking-wide text-[var(--journal-teal)]">
                      {t.readMore}
                    </p>
                  </div>
                </Link>
              );
            })()}
          </section>
        ) : null}

        {/* Magazine grid */}
        <section className="mt-10">
          <h2 className="font-wenkai text-3xl tracking-wide md:text-4xl">
            {t.listTitle}
          </h2>

          {gridItems.length ? (
            <div className="magazine-masonry mt-6">
              {gridItems.map((item) => {
                const L = localizeCampusDeal(item, locale);
                const cover = resolveDealCover({
                  slug: item.slug,
                  categorySlug: item.categorySlug,
                  coverImageUrl: item.coverImageUrl,
                });
                return (
                  <article
                    key={item.id}
                    className="border border-[var(--journal-line-soft)] bg-[var(--journal-cream)]"
                  >
                    <Link
                      href={dealHref(slug, item.slug)}
                      className="group flex h-full flex-col"
                    >
                      <div className="relative aspect-[16/10] border-b border-[var(--journal-line-soft)] bg-[#efe9dc]">
                        <ImageWithFallback
                          src={cover}
                          fallbackSrc={categorySticker(
                            item.categorySlug || "life",
                          )}
                          alt={L.brand || L.name}
                          fill
                          className={
                            isStickerCover(cover)
                              ? "object-contain p-8 saturate-[0.95] transition-transform duration-500 group-hover:scale-[1.02]"
                              : "object-cover saturate-[0.9] transition-transform duration-500 group-hover:scale-[1.02]"
                          }
                          sizes="(max-width: 768px) 100vw, 40vw"
                        />
                      </div>
                      <div className="flex flex-1 flex-col p-5">
                        <h3 className="font-wenkai text-2xl leading-snug tracking-wide">
                          {L.brand || L.name}
                        </h3>
                        <div className="mt-3">
                          <DiscountMark label={L.discountLabel} />
                        </div>
                        <p className="mt-3 line-clamp-2 flex-1 text-sm leading-relaxed text-[var(--journal-muted)] md:text-base">
                          {L.summary}
                        </p>
                        <p className="mt-4 text-sm tracking-wide text-[var(--journal-teal)]">
                          {t.detail} →
                        </p>
                      </div>
                    </Link>
                  </article>
                );
              })}
            </div>
          ) : (
            <p className="mt-8 text-base text-[var(--journal-muted)]">
              {t.empty}
            </p>
          )}
        </section>
      </div>

      {/* Nationwide */}
      <section className="border-t border-[var(--journal-line-soft)] bg-[var(--journal-mint)]/45">
        <div className="mx-auto max-w-[1040px] px-4 py-12 md:px-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="font-wenkai text-3xl tracking-wide md:text-4xl">
              {t.nationalTitle}
            </h2>
            <Link
              href={`/offers?source=admin_curated${
                filters.category ? `&category=${filters.category}` : ""
              }`}
              className="text-base tracking-wide text-[var(--journal-teal)] hover:underline"
            >
              {t.viewAll} →
            </Link>
          </div>

          {offers.length ? (
            <ul className="mt-6 grid gap-px border border-[var(--journal-line-soft)] bg-[var(--journal-line-soft)] sm:grid-cols-2 lg:grid-cols-3">
              {offers.slice(0, 6).map((offer) => {
              const O = localizeOffer(offer, locale);
              return (
                <li key={offer.id} className="bg-[var(--journal-cream)]">
                  <Link
                    href={`/offers/${offer.slug}`}
                    className="group flex h-full flex-col p-6 transition-colors hover:bg-white"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-wenkai text-xl leading-snug tracking-wide group-hover:text-[var(--journal-teal)]">
                        {O.title}
                      </h3>
                    </div>
                    {offer.discountLabel ? (
                      <p className="magazine-discount mt-4 text-3xl text-[var(--journal-coral)]">
                        {offer.discountLabel}
                      </p>
                    ) : null}
                    <p className="mt-3 line-clamp-2 text-base leading-relaxed text-[var(--journal-muted)]">
                      {O.summary}
                    </p>
                  </Link>
                </li>
              );
              })}
            </ul>
          ) : (
            <p className="mt-6 text-base text-[var(--journal-muted)]">
              {t.noNational}
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
