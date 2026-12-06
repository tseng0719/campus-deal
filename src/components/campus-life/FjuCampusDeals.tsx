"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent } from "react";
import { illustrationForCategorySlug } from "@/lib/illustrations";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import type {
  CampusExploreArea,
  CampusExploreCategory,
  CampusExploreItem,
  Offer,
  University,
} from "@/lib/types";

type FjuCampusDealsProps = {
  university: University;
  categories: CampusExploreCategory[];
  areas: CampusExploreArea[];
  items: CampusExploreItem[];
  offers: Offer[];
  filters: { category?: string; area?: string; q?: string };
};

const copy = {
  "zh-TW": {
    crumb: "校園優惠",
    heroTitle: "輔仁大學學生優惠",
    heroEn: "FJU Student Deals",
    heroLead: "整理輔大周邊與校園內可確認的學生折扣、免費福利與教育方案。",
    categories: "優惠分類",
    all: "全部",
    search: "搜尋優惠",
    searchPlaceholder: "店家、品牌、關鍵字",
    areas: "生活圈",
    localTitle: "輔大周邊精選學生優惠",
    localLead: "公開資訊整理，非虛構優惠。有正式合作者會標示「平台合作」。",
    nationalTitle: "全國適用學生優惠",
    nationalLead: "與輔大在地優惠分開呈現的官方整理方案。",
    viewAll: "查看全部官方優惠",
    empty: "這個條件下尚無已上架的學生優惠。",
    clear: "清除條件",
    publicInfo: "公開優惠資訊",
    partner: "平台合作優惠",
    eligibility: "適用條件",
    period: "優惠期限",
    howTo: "使用方式",
    area: "所在區域",
    source: "資訊來源",
    verified: "查證",
    discount: "優惠",
  },
  en: {
    crumb: "Campus Deals",
    heroTitle: "Fu Jen Student Deals",
    heroEn: "FJU Student Deals",
    heroLead:
      "Verified student discounts, free campus benefits, and education offers around FJU.",
    categories: "Categories",
    all: "All",
    search: "Search",
    searchPlaceholder: "Brand, shop, keyword",
    areas: "Neighborhood",
    localTitle: "Featured FJU student deals",
    localLead:
      "Curated public info only — never fictional. Partner deals are labeled clearly.",
    nationalTitle: "Nationwide student deals",
    nationalLead: "Official curated offers shown separately from FJU local deals.",
    viewAll: "Browse all curated offers",
    empty: "No published student deals for this filter.",
    clear: "Clear filters",
    publicInfo: "Public deal info",
    partner: "Partner deal",
    eligibility: "Eligibility",
    period: "Period",
    howTo: "How to use",
    area: "Area",
    source: "Source",
    verified: "Verified",
    discount: "Deal",
  },
} as const;

function hrefFor(
  slug: string,
  next: { category?: string; area?: string; q?: string },
) {
  const params = new URLSearchParams();
  if (next.category) params.set("category", next.category);
  if (next.area) params.set("area", next.area);
  if (next.q) params.set("q", next.q);
  const q = params.toString();
  return q ? `/campus-life/${slug}?${q}` : `/campus-life/${slug}`;
}

function categoryName(
  category: CampusExploreCategory,
  locale: "zh-TW" | "en",
) {
  return locale === "en" ? category.nameEn || category.nameZh : category.nameZh;
}

function areaName(area: CampusExploreArea, locale: "zh-TW" | "en") {
  return locale === "en" ? area.nameEn || area.nameZh : area.nameZh;
}

function offerTitle(offer: Offer, locale: "zh-TW" | "en") {
  return locale === "en" && offer.titleEn ? offer.titleEn : offer.titleZh;
}

export function FjuCampusDeals({
  university,
  categories,
  areas,
  items,
  offers,
  filters,
}: FjuCampusDealsProps) {
  const { locale } = useLocale();
  const t = copy[locale];
  const router = useRouter();
  const slug = university.slug || "fju";

  function onSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const q = String(form.get("q") ?? "").trim();
    router.push(
      hrefFor(slug, {
        category: filters.category,
        area: filters.area,
        q: q || undefined,
      }),
    );
  }

  return (
    <div className="bg-brand-cream">
      {/* 1. Compact hero */}
      <section className="border-b border-brand-deep/10 bg-brand-deep text-brand-cream">
        <div className="mx-auto grid max-w-[1200px] grid-cols-12 gap-4 px-4 py-8 md:px-6 md:py-10">
          <div className="col-span-12 md:col-span-7 lg:col-span-8">
            <p className="text-sm text-brand-cream/65">
              <Link href="/campus-life" className="hover:text-brand-butter">
                {t.crumb}
              </Link>
              <span className="mx-2 opacity-40">/</span>
              {locale === "en" ? university.nameEn : university.nameZh}
            </p>
            <h1 className="mt-3 font-serif text-3xl leading-tight text-brand-cream md:text-4xl">
              {t.heroTitle}
            </h1>
            <p className="mt-1 font-display text-lg italic text-brand-coral md:text-xl">
              {t.heroEn}
            </p>
            <p className="mt-3 max-w-xl text-sm leading-7 text-brand-cream/80 md:text-base">
              {t.heroLead}
            </p>
          </div>
          <div className="col-span-12 md:col-span-5 lg:col-span-4">
            <div className="relative aspect-[4/3] overflow-hidden bg-brand-teal/30">
              <Image
                src="/campus/fju/gate-main.jpg"
                alt={
                  locale === "en"
                    ? "Fu Jen University"
                    : "輔仁大學"
                }
                fill
                priority
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 360px"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Category nav */}
      <nav
        aria-label={t.categories}
        className="border-b border-brand-deep/10 bg-brand-cream"
      >
        <div className="mx-auto max-w-[1200px] px-4 md:px-6">
          <p className="pt-4 text-xs tracking-[0.14em] text-brand-muted uppercase">
            {t.categories}
          </p>
          <div className="flex gap-1 overflow-x-auto pb-3 pt-2">
            <Link
              href={hrefFor(slug, { area: filters.area, q: filters.q })}
              className={`shrink-0 px-3 py-2 text-sm ${
                !filters.category
                  ? "font-medium text-brand-deep underline decoration-brand-coral decoration-2 underline-offset-8"
                  : "text-brand-muted hover:text-brand-deep"
              }`}
            >
              {t.all}
            </Link>
            {categories.map((category) => (
              <Link
                key={category.id}
                href={hrefFor(slug, {
                  category: category.slug,
                  area: filters.area,
                  q: filters.q,
                })}
                className={`shrink-0 px-3 py-2 text-sm ${
                  filters.category === category.slug
                    ? "font-medium text-brand-deep underline decoration-brand-coral decoration-2 underline-offset-8"
                    : "text-brand-muted hover:text-brand-deep"
                }`}
              >
                {categoryName(category, locale)}
              </Link>
            ))}
          </div>
        </div>
      </nav>

      {/* 3. Search + area filters */}
      <div className="border-b border-brand-deep/10 bg-brand-cream">
        <div className="mx-auto grid max-w-[1200px] grid-cols-12 gap-4 px-4 py-5 md:px-6">
          <form
            onSubmit={onSearch}
            className="col-span-12 flex flex-col gap-2 sm:flex-row md:col-span-5"
          >
            <label className="sr-only" htmlFor="campus-deal-q">
              {t.search}
            </label>
            <input
              id="campus-deal-q"
              name="q"
              type="search"
              defaultValue={filters.q ?? ""}
              placeholder={t.searchPlaceholder}
              className="min-w-0 flex-1 border border-brand-deep/20 bg-brand-cream px-3 py-2.5 text-sm text-brand-ink outline-none focus:border-brand-deep"
            />
            <button
              type="submit"
              className="bg-brand-deep px-4 py-2.5 text-sm text-brand-cream hover:bg-brand-teal"
            >
              {t.search}
            </button>
          </form>
          <div className="col-span-12 md:col-span-7">
            <p className="mb-2 text-xs tracking-[0.12em] text-brand-muted uppercase">
              {t.areas}
            </p>
            <div className="flex flex-wrap gap-2">
              <Link
                href={hrefFor(slug, {
                  category: filters.category,
                  q: filters.q,
                })}
                className={`border px-3 py-1.5 text-sm ${
                  !filters.area
                    ? "border-brand-deep bg-brand-deep text-brand-cream"
                    : "border-brand-deep/20 text-brand-ink hover:border-brand-deep"
                }`}
              >
                {t.all}
              </Link>
              {areas.map((area) => (
                <Link
                  key={area.id}
                  href={hrefFor(slug, {
                    category: filters.category,
                    area: area.slug,
                    q: filters.q,
                  })}
                  className={`border px-3 py-1.5 text-sm ${
                    filters.area === area.slug
                      ? "border-brand-coral bg-brand-coral/20 text-brand-ink"
                      : "border-brand-deep/20 text-brand-ink hover:border-brand-deep"
                  }`}
                >
                  {areaName(area, locale)}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 4. Local student deals */}
      <section className="mx-auto max-w-[1200px] px-4 py-10 md:px-6 md:py-12">
        <div className="grid grid-cols-12 items-end gap-4">
          <div className="col-span-12 md:col-span-9">
            <h2 className="font-serif text-2xl text-brand-ink md:text-3xl">
              {t.localTitle}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-7 text-brand-muted">
              {t.localLead}
            </p>
          </div>
          <div className="col-span-12 hidden justify-end md:col-span-3 md:flex">
            <div className="relative h-14 w-14 opacity-90">
              <Image
                src="/illustrations/food.jpg"
                alt=""
                fill
                className="object-cover"
                sizes="56px"
              />
            </div>
          </div>
        </div>

        {items.length ? (
          <div className="mt-8 grid grid-cols-12 gap-x-5 gap-y-10">
            {items.map((item) => (
              <article
                key={item.id}
                className="col-span-12 border-t border-brand-deep/10 pt-6 sm:col-span-6 lg:col-span-4"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-brand-peach">
                  <Image
                    src={
                      item.coverImageUrl ||
                      illustrationForCategorySlug(item.categorySlug || "life")
                    }
                    alt={item.brandNameZh || item.nameZh}
                    fill
                    className="object-cover"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 360px"
                  />
                </div>

                <div className="mt-4 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs tracking-[0.12em] text-brand-muted uppercase">
                      {item.dealKind === "partner" ? t.partner : t.publicInfo}
                      {item.categoryNameZh ? ` · ${item.categoryNameZh}` : ""}
                    </p>
                    <h3 className="mt-1 font-serif text-xl leading-snug text-brand-ink">
                      {item.brandNameZh || item.nameZh}
                    </h3>
                  </div>
                  <p className="shrink-0 font-serif text-2xl leading-none text-brand-coral md:text-3xl">
                    {item.discountLabel || t.discount}
                  </p>
                </div>

                <p className="mt-3 text-sm leading-7 text-brand-ink/90">
                  {item.summaryZh || item.nameZh}
                </p>

                <dl className="mt-4 space-y-2 text-sm leading-6 text-brand-muted">
                  {item.eligibilityZh ? (
                    <div>
                      <dt className="inline text-brand-ink">{t.eligibility}：</dt>
                      <dd className="inline">{item.eligibilityZh}</dd>
                    </div>
                  ) : null}
                  {item.periodNoteZh || item.openHours ? (
                    <div>
                      <dt className="inline text-brand-ink">{t.period}：</dt>
                      <dd className="inline">
                        {item.periodNoteZh || item.openHours}
                      </dd>
                    </div>
                  ) : null}
                  {item.howToUseZh ? (
                    <div>
                      <dt className="inline text-brand-ink">{t.howTo}：</dt>
                      <dd className="inline">{item.howToUseZh}</dd>
                    </div>
                  ) : null}
                  {(item.areaNameZh || item.address) && (
                    <div>
                      <dt className="inline text-brand-ink">{t.area}：</dt>
                      <dd className="inline">
                        {item.areaNameZh || item.address}
                      </dd>
                    </div>
                  )}
                  {item.sourceUrl ? (
                    <div>
                      <dt className="inline text-brand-ink">{t.source}：</dt>
                      <dd className="inline">
                        <a
                          href={item.sourceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-brand-teal underline underline-offset-4"
                        >
                          {locale === "en" ? "Open source" : "查看來源"}
                        </a>
                        {item.verifiedAt
                          ? ` · ${t.verified} ${item.verifiedAt}`
                          : ""}
                      </dd>
                    </div>
                  ) : null}
                </dl>

                {item.officialLinks.length ? (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {item.officialLinks.slice(0, 3).map((link) => (
                      <a
                        key={`${link.label}-${link.url}`}
                        href={link.url}
                        target="_blank"
                        rel="noreferrer"
                        className="border border-brand-deep px-2.5 py-1.5 text-xs text-brand-deep hover:bg-brand-deep hover:text-brand-cream"
                      >
                        {link.label}
                      </a>
                    ))}
                  </div>
                ) : null}
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-8 border border-dashed border-brand-deep/20 px-5 py-8">
            <p className="font-serif text-xl text-brand-ink">{t.empty}</p>
            <Link
              href={`/campus-life/${slug}`}
              className="mt-4 inline-flex text-sm text-brand-teal underline underline-offset-4"
            >
              {t.clear}
            </Link>
          </div>
        )}
      </section>

      {/* 5. Nationwide */}
      <section className="border-t border-brand-deep/10 bg-brand-deep text-brand-cream">
        <div className="mx-auto max-w-[1200px] px-4 py-10 md:px-6 md:py-12">
          <div className="grid grid-cols-12 gap-6">
            <div className="col-span-12 md:col-span-4">
              <h2 className="font-serif text-2xl text-brand-cream md:text-3xl">
                {t.nationalTitle}
              </h2>
              <p className="mt-3 text-sm leading-7 text-brand-cream/75">
                {t.nationalLead}
              </p>
              <Link
                href="/offers?source=admin_curated"
                className="mt-5 inline-flex border border-brand-butter px-3 py-2 text-sm text-brand-butter hover:bg-brand-butter hover:text-brand-deep"
              >
                {t.viewAll}
              </Link>
            </div>
            <ul className="col-span-12 divide-y divide-brand-cream/15 md:col-span-8">
              {offers.slice(0, 6).map((offer) => (
                <li key={offer.id}>
                  <Link
                    href={`/offers/${offer.slug}`}
                    className="flex items-baseline justify-between gap-4 py-4 hover:text-brand-butter"
                  >
                    <span>
                      <span className="block font-serif text-lg text-brand-cream">
                        {offerTitle(offer, locale)}
                      </span>
                      <span className="mt-1 block text-xs text-brand-cream/55">
                        {t.publicInfo}
                      </span>
                    </span>
                    <span className="shrink-0 font-serif text-xl text-brand-coral">
                      {offer.discountLabel || "→"}
                    </span>
                  </Link>
                </li>
              ))}
              {!offers.length ? (
                <li className="py-4 text-sm text-brand-cream/70">{t.empty}</li>
              ) : null}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
