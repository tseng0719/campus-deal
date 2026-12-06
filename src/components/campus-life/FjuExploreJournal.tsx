"use client";

import Image from "next/image";
import Link from "next/link";
import { mapsUrl } from "@/lib/campus-explore-utils";
import { illustrationForCategorySlug } from "@/lib/illustrations";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import type {
  CampusExploreArea,
  CampusExploreCategory,
  CampusExploreItem,
  Offer,
  University,
} from "@/lib/types";

type FjuExploreJournalProps = {
  university: University;
  categories: CampusExploreCategory[];
  areas: CampusExploreArea[];
  allItems: CampusExploreItem[];
  items: CampusExploreItem[];
  offers: Offer[];
  filters: { category?: string; area?: string };
};

const copy = {
  "zh-TW": {
    crumbExplore: "校園探索",
    heroEyebrow: "FJU CAMPUS JOURNAL",
    heroTitle: "輔大日常",
    heroEn: "Explore FJU.",
    heroLead: "從校園出發，發現生活裡值得收藏的小事。",
    heroNote: "校園指南資訊｜非虛構店家清單",
    navLabel: "校園分類導覽",
    all: "全部",
    lifeTitle: "生活圈探索",
    lifeEn: "Neighborhoods",
    lifeLead: "選一個生活圈，再搭配分類，慢慢逛出自己的輔大節奏。",
    mapTitle: "據點散步圖",
    mapLead: "以真實校園照片作為散步起點；點區域或開啟導航。",
    openNav: "開啟導航",
    noMap: "尚無可標示的公開據點。",
    picksTitle: "校園精選",
    picksEn: "Campus Selection",
    picksLead: "先讀幾則已查證的生活福利，再決定今天要去哪裡。",
    guideLabel: "校園指南",
    benefitsTitle: "校園專屬優惠與資源",
    benefitsEn: "Campus Benefits",
    benefitsLead:
      "只收錄適用輔大學生生活的公開資源與福利。沒有合作關係的店家，不會標成合作商家。",
    verified: "查證",
    source: "主要來源",
    nationalTitle: "全國性學生優惠",
    nationalEn: "Nationwide",
    nationalLead:
      "與輔大校園指南分開呈現。以下為官方整理的通用學生優惠資訊。",
    viewAllOffers: "查看全部官方優惠",
    emptyTitle: "這個篩選還沒有公開內容",
    emptyLead:
      "我們不會用空白卡片或虛構店家填版面。換個分類／生活圈，或稍後再回來。",
    clearFilters: "清除篩選",
    publishedCount: (n: number) => `已公開 ${n} 則`,
    photoCredit: "主視覺：輔大正門實景（Wikimedia Commons）",
    areaHint: "生活圈",
    itemCount: (n: number) => `${n} 則`,
  },
  en: {
    crumbExplore: "Campus Explore",
    heroEyebrow: "FJU CAMPUS JOURNAL",
    heroTitle: "輔大日常",
    heroEn: "Explore FJU.",
    heroLead: "Start on campus. Collect the small things worth keeping.",
    heroNote: "Campus guide notes — no fictional shops",
    navLabel: "Browse by category",
    all: "All",
    lifeTitle: "Life Circles",
    lifeEn: "Neighborhoods",
    lifeLead: "Pick a neighborhood, then filter by category — at your own pace.",
    mapTitle: "Walking map",
    mapLead: "Real campus photos as a starting point. Jump to an area or open maps.",
    openNav: "Open maps",
    noMap: "No mapped public spots yet.",
    picksTitle: "Campus Selection",
    picksEn: "Campus Selection",
    picksLead: "A few verified student-life notes to begin with.",
    guideLabel: "Campus guide",
    benefitsTitle: "Campus benefits & resources",
    benefitsEn: "Campus Benefits",
    benefitsLead:
      "Only verified campus resources. Unpartnered shops are never labeled as partners.",
    verified: "Verified",
    source: "Primary source",
    nationalTitle: "Nationwide student deals",
    nationalEn: "Nationwide",
    nationalLead:
      "Shown separately from the FJU campus guide. Official curated student offers.",
    viewAllOffers: "Browse all curated offers",
    emptyTitle: "Nothing published for this filter",
    emptyLead:
      "We won’t fill the page with empty cards or fictional shops. Try another filter.",
    clearFilters: "Clear filters",
    publishedCount: (n: number) => `${n} published`,
    photoCredit: "Hero photo: FJU main gate (Wikimedia Commons)",
    areaHint: "Area",
    itemCount: (n: number) => `${n}`,
  },
} as const;

const categoryArt: Record<string, string> = {
  "campus-food": "food",
  "nearby-shops": "life",
  learning: "learning",
  landmarks: "leisure",
  transport: "travel",
  events: "leisure",
};

const areaArt: Record<string, string> = {
  "main-gate": "/campus/fju/gate-main.jpg",
  "lane-514": "/campus/fju/gate-alt.jpg",
  "arts-gate": "/campus/fju/chapel.jpg",
  "guizi-rd": "/campus/fju/campus-night.jpg",
  "on-campus": "/campus/fju/campus-overview.jpg",
};

function categoryLabel(
  category: CampusExploreCategory,
  locale: "zh-TW" | "en",
) {
  return locale === "en" ? category.nameEn || category.nameZh : category.nameZh;
}

function areaLabel(area: CampusExploreArea, locale: "zh-TW" | "en") {
  return locale === "en" ? area.nameEn || area.nameZh : area.nameZh;
}

function itemTitle(item: CampusExploreItem, locale: "zh-TW" | "en") {
  return locale === "en" && item.nameEn ? item.nameEn : item.nameZh;
}

function offerTitle(offer: Offer, locale: "zh-TW" | "en") {
  return locale === "en" && offer.titleEn ? offer.titleEn : offer.titleZh;
}

function paragraphs(text: string) {
  return text
    .split(/\n+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function buildHref(
  slug: string,
  next: { category?: string; area?: string },
) {
  const params = new URLSearchParams();
  if (next.category) params.set("category", next.category);
  if (next.area) params.set("area", next.area);
  const q = params.toString();
  return q ? `/campus-life/${slug}?${q}` : `/campus-life/${slug}`;
}

export function FjuExploreJournal({
  university,
  categories,
  areas,
  allItems,
  items,
  offers,
  filters,
}: FjuExploreJournalProps) {
  const { locale } = useLocale();
  const t = copy[locale];
  const slug = university.slug || "fju";

  const countsByCategory = Object.fromEntries(
    categories.map((category) => [
      category.slug,
      allItems.filter((item) => item.categorySlug === category.slug).length,
    ]),
  ) as Record<string, number>;

  const countsByArea = Object.fromEntries(
    areas.map((area) => [
      area.slug,
      allItems.filter((item) => item.areaSlug === area.slug).length,
    ]),
  ) as Record<string, number>;

  const featured = items[0];
  const supporting = items.slice(1, 3);
  const rest = items.slice(3);
  const mapItems = items.filter((item) => item.lat != null || item.address);
  const activeArea = areas.find((area) => area.slug === filters.area);

  return (
    <div className="bg-brand-cream">
      {/* 1. Hero — asymmetric deep / photo */}
      <section className="relative overflow-hidden bg-brand-deep text-brand-cream">
        <div className="mx-auto grid min-h-[78svh] max-w-7xl lg:grid-cols-[0.92fr_1.08fr]">
          <div className="relative order-2 min-h-[42svh] lg:order-1 lg:min-h-full">
            <Image
              src="/campus/fju/gate-main.jpg"
              alt={
                locale === "en"
                  ? "Fu Jen Catholic University main gate"
                  : "輔仁大學正門實景"
              }
              fill
              priority
              className="object-cover object-[50%_35%]"
              sizes="(max-width: 1024px) 100vw, 48vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-brand-deep via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:via-transparent lg:to-brand-deep/55" />
            <div className="absolute bottom-5 left-5 right-5 hidden max-w-xs lg:block">
              <div className="relative aspect-[4/3] w-40 overflow-hidden opacity-95">
                <Image
                  src="/illustrations/life.jpg"
                  alt=""
                  fill
                  className="object-cover"
                  sizes="160px"
                />
              </div>
              <p className="mt-3 text-xs leading-5 text-brand-cream/70">
                {t.photoCredit}
              </p>
            </div>
          </div>

          <div className="relative order-1 flex flex-col justify-between px-5 py-10 sm:px-8 md:px-10 lg:order-2 lg:py-14 xl:px-14">
            <div className="animate-fade-up">
              <p className="text-sm text-brand-cream/65">
                <Link href="/campus-life" className="hover:text-brand-butter">
                  {t.crumbExplore}
                </Link>
                <span className="mx-2 opacity-50">/</span>
                {locale === "en" ? university.nameEn : university.nameZh}
              </p>
              <p className="mt-8 font-display text-sm tracking-[0.22em] text-brand-butter">
                {t.heroEyebrow}
              </p>
              <h1 className="mt-4 font-serif text-[clamp(2.8rem,8vw,5.6rem)] leading-[1.05] text-brand-cream">
                {t.heroTitle}
              </h1>
              <p className="mt-3 font-display text-3xl italic text-brand-coral md:text-4xl">
                {t.heroEn}
              </p>
              <p className="mt-6 max-w-md text-base leading-8 text-brand-cream/82 md:text-lg">
                {t.heroLead}
              </p>
            </div>

            <div className="animate-fade-up-delay mt-10 flex flex-wrap items-end justify-between gap-6 border-t border-brand-cream/20 pt-6">
              <div>
                <p className="text-xs tracking-[0.16em] text-brand-cream/55 uppercase">
                  Campus Deal
                </p>
                <p className="mt-2 text-sm text-brand-cream/75">{t.heroNote}</p>
              </div>
              <p className="font-display text-2xl text-brand-butter">
                {t.publishedCount(allItems.length)}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Category nav */}
      <nav
        aria-label={t.navLabel}
        className="sticky top-[61px] z-20 border-y border-brand-deep/10 bg-brand-cream/95 backdrop-blur-sm"
      >
        <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 py-3 md:px-8">
          <Link
            href={buildHref(slug, { area: filters.area })}
            className={`shrink-0 px-3 py-2 text-sm transition-colors ${
              !filters.category
                ? "font-medium text-brand-deep underline decoration-brand-coral decoration-2 underline-offset-8"
                : "text-brand-muted hover:text-brand-deep"
            }`}
          >
            {t.all}
          </Link>
          {categories.map((category) => {
            const count = countsByCategory[category.slug] ?? 0;
            const active = filters.category === category.slug;
            return (
              <Link
                key={category.id}
                href={buildHref(slug, {
                  category: category.slug,
                  area: filters.area,
                })}
                className={`shrink-0 px-3 py-2 text-sm transition-colors ${
                  active
                    ? "font-medium text-brand-deep underline decoration-brand-coral decoration-2 underline-offset-8"
                    : "text-brand-muted hover:text-brand-deep"
                }`}
              >
                {categoryLabel(category, locale)}
                {count > 0 ? (
                  <span className="ml-1 text-xs text-brand-muted/80">
                    {t.itemCount(count)}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* 3. Life circles */}
      <section className="mx-auto max-w-7xl px-4 py-14 md:px-8 md:py-20">
        <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
          <div>
            <p className="font-display text-sm tracking-[0.2em] text-brand-teal uppercase">
              {t.lifeEn}
            </p>
            <h2 className="mt-3 font-serif text-4xl text-brand-ink md:text-5xl">
              {t.lifeTitle}
            </h2>
            <p className="mt-4 max-w-xl text-base leading-8 text-brand-muted">
              {t.lifeLead}
            </p>

            <div className="mt-8 space-y-0">
              {areas.map((area, index) => {
                const active = filters.area === area.slug;
                const count = countsByArea[area.slug] ?? 0;
                return (
                  <Link
                    key={area.id}
                    href={buildHref(slug, {
                      area: area.slug,
                      category: filters.category,
                    })}
                    className={`group flex items-stretch gap-4 border-t border-brand-deep/12 py-5 transition-colors last:border-b ${
                      active ? "bg-brand-mint/35" : "hover:bg-brand-peach/40"
                    }`}
                  >
                    <span className="w-10 shrink-0 font-display text-2xl text-brand-coral">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-serif text-2xl text-brand-ink group-hover:text-brand-teal">
                        {areaLabel(area, locale)}
                      </span>
                      <span className="mt-1 block text-sm text-brand-muted">
                        {count > 0
                          ? t.publishedCount(count)
                          : locale === "en"
                            ? "No published notes yet"
                            : "尚無已公開筆記"}
                      </span>
                    </span>
                    <span className="relative hidden w-24 shrink-0 self-center sm:block">
                      <span className="relative block aspect-[4/3] overflow-hidden">
                        <Image
                          src={areaArt[area.slug] || "/campus/fju/gate.jpg"}
                          alt=""
                          fill
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                          sizes="96px"
                        />
                      </span>
                    </span>
                  </Link>
                );
              })}
            </div>
            {filters.area ? (
              <Link
                href={buildHref(slug, { category: filters.category })}
                className="mt-6 inline-flex text-sm text-brand-teal underline decoration-brand-butter decoration-2 underline-offset-6"
              >
                {t.clearFilters}
              </Link>
            ) : null}
          </div>

          <aside className="bg-brand-deep px-6 py-8 text-brand-cream md:px-8 md:py-10 lg:sticky lg:top-28 lg:self-start">
            <p className="font-display text-sm tracking-[0.18em] text-brand-butter">
              MAP
            </p>
            <h3 className="mt-3 font-serif text-3xl text-brand-cream">
              {t.mapTitle}
            </h3>
            <p className="mt-4 text-sm leading-7 text-brand-cream/75">
              {t.mapLead}
              {activeArea
                ? ` · ${areaLabel(activeArea, locale)}`
                : ""}
            </p>

            <div className="relative mt-6 aspect-[5/4] overflow-hidden">
              <Image
                src={
                  activeArea
                    ? areaArt[activeArea.slug] || "/campus/fju/campus-overview.jpg"
                    : "/campus/fju/campus-overview.jpg"
                }
                alt=""
                fill
                className="object-cover"
                sizes="420px"
              />
              <div className="absolute inset-0 bg-brand-deep/25" />
              <div className="absolute bottom-3 left-3 right-3 flex flex-wrap gap-2">
                {areas.slice(0, 5).map((area, index) => (
                  <Link
                    key={area.id}
                    href={buildHref(slug, {
                      area: area.slug,
                      category: filters.category,
                    })}
                    className={`inline-flex h-8 w-8 items-center justify-center text-sm font-medium ${
                      filters.area === area.slug
                        ? "bg-brand-butter text-brand-deep"
                        : "bg-brand-cream/90 text-brand-deep"
                    }`}
                    aria-label={areaLabel(area, locale)}
                  >
                    {index + 1}
                  </Link>
                ))}
              </div>
            </div>

            <ul className="mt-6 space-y-4">
              {mapItems.length ? (
                mapItems.map((item) => (
                  <li key={item.id} className="border-t border-brand-cream/20 pt-4">
                    <p className="font-medium text-brand-cream">
                      {itemTitle(item, locale)}
                    </p>
                    <p className="mt-1 text-sm text-brand-cream/65">
                      {item.areaNameZh || item.address}
                    </p>
                    <a
                      href={mapsUrl(item)}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-3 inline-flex border border-brand-butter/80 px-3 py-1.5 text-sm text-brand-butter transition-colors hover:bg-brand-butter hover:text-brand-deep"
                    >
                      {t.openNav}
                    </a>
                  </li>
                ))
              ) : (
                <li className="text-sm text-brand-cream/70">{t.noMap}</li>
              )}
            </ul>
          </aside>
        </div>
      </section>

      {/* 4. Campus selection — magazine rhythm */}
      <section className="border-t border-brand-deep/10 bg-brand-peach/30">
        <div className="mx-auto max-w-7xl px-4 py-14 md:px-8 md:py-20">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="font-display text-sm tracking-[0.2em] text-brand-coral uppercase">
                {t.picksEn}
              </p>
              <h2 className="mt-3 font-serif text-4xl text-brand-ink md:text-5xl">
                {t.picksTitle}
              </h2>
              <p className="mt-4 max-w-xl text-base leading-8 text-brand-muted">
                {t.picksLead}
              </p>
            </div>
            <div className="relative hidden h-24 w-24 md:block">
              <Image
                src="/illustrations/food.jpg"
                alt=""
                fill
                className="object-cover"
                sizes="96px"
              />
            </div>
          </div>

          {!items.length ? (
            <div className="mt-12 max-w-2xl border-l-4 border-brand-coral bg-brand-cream px-6 py-8">
              <p className="font-serif text-3xl text-brand-ink">{t.emptyTitle}</p>
              <p className="mt-3 text-brand-muted">{t.emptyLead}</p>
              <Link
                href={`/campus-life/${slug}`}
                className="mt-6 inline-flex bg-brand-deep px-4 py-2.5 text-sm text-brand-cream"
              >
                {t.clearFilters}
              </Link>
            </div>
          ) : (
            <div className="mt-12 space-y-16">
              {featured ? (
                <article className="grid gap-8 lg:grid-cols-[1.25fr_0.75fr] lg:gap-12">
                  <div className="relative aspect-[16/11] overflow-hidden bg-brand-mint sm:aspect-[5/3]">
                    <Image
                      src={
                        featured.coverImageUrl ||
                        illustrationForCategorySlug("life")
                      }
                      alt={itemTitle(featured, locale)}
                      fill
                      className="object-cover"
                      sizes="(max-width: 1024px) 100vw, 60vw"
                    />
                  </div>
                  <div className="flex flex-col justify-center lg:py-4">
                    <p className="text-xs tracking-[0.16em] text-brand-teal uppercase">
                      {t.guideLabel}
                      {featured.categoryNameZh
                        ? ` · ${
                            locale === "en" && featured.categorySlug
                              ? categories.find(
                                  (c) => c.slug === featured.categorySlug,
                                )?.nameEn || featured.categoryNameZh
                              : featured.categoryNameZh
                          }`
                        : ""}
                    </p>
                    <h3 className="mt-3 font-serif text-3xl leading-snug text-brand-ink md:text-4xl">
                      {itemTitle(featured, locale)}
                    </h3>
                    <p className="mt-4 text-base leading-8 text-brand-muted">
                      {featured.summaryZh}
                    </p>
                    {featured.openHours ? (
                      <p className="mt-4 text-sm text-brand-ink">
                        {featured.openHours}
                      </p>
                    ) : null}
                    <div className="mt-6 flex flex-wrap gap-x-4 gap-y-2 text-sm">
                      <a
                        href={`#benefit-${featured.slug}`}
                        className="font-medium text-brand-deep underline decoration-brand-butter decoration-2 underline-offset-6"
                      >
                        {locale === "en" ? "Read more" : "閱讀詳情"}
                      </a>
                      <a
                        href={mapsUrl(featured)}
                        target="_blank"
                        rel="noreferrer"
                        className="text-brand-teal"
                      >
                        {t.openNav} →
                      </a>
                    </div>
                  </div>
                </article>
              ) : null}

              {supporting.length ? (
                <div className="grid gap-10 md:grid-cols-2 md:gap-8 lg:gap-12">
                  {supporting.map((item, index) => (
                    <article
                      key={item.id}
                      className={
                        index === 1
                          ? "md:mt-16"
                          : ""
                      }
                    >
                      <div
                        className={`relative overflow-hidden bg-brand-mint ${
                          index === 0 ? "aspect-[4/5]" : "aspect-[5/4]"
                        }`}
                      >
                        <Image
                          src={
                            item.coverImageUrl ||
                            illustrationForCategorySlug(
                              categoryArt[item.categorySlug || ""] || "life",
                            )
                          }
                          alt={itemTitle(item, locale)}
                          fill
                          className="object-cover"
                          sizes="(max-width: 768px) 100vw, 40vw"
                        />
                      </div>
                      <p className="mt-4 text-xs tracking-[0.14em] text-brand-muted uppercase">
                        {item.areaNameZh || t.areaHint}
                      </p>
                      <h3 className="mt-2 font-serif text-2xl text-brand-ink md:text-3xl">
                        {itemTitle(item, locale)}
                      </h3>
                      <p className="mt-3 text-sm leading-7 text-brand-muted">
                        {item.summaryZh}
                      </p>
                      <a
                        href={`#benefit-${item.slug}`}
                        className="mt-4 inline-flex text-sm text-brand-deep underline decoration-brand-coral underline-offset-6"
                      >
                        {locale === "en" ? "Details" : "詳情"}
                      </a>
                    </article>
                  ))}
                </div>
              ) : null}

              {rest.length ? (
                <div className="grid gap-8 border-t border-brand-deep/10 pt-10 md:grid-cols-3">
                  {rest.map((item) => (
                    <article key={item.id}>
                      <div className="relative aspect-[3/2] overflow-hidden bg-brand-mint">
                        <Image
                          src={
                            item.coverImageUrl ||
                            illustrationForCategorySlug("life")
                          }
                          alt={itemTitle(item, locale)}
                          fill
                          className="object-cover"
                          sizes="280px"
                        />
                      </div>
                      <h3 className="mt-3 font-serif text-xl text-brand-ink">
                        {itemTitle(item, locale)}
                      </h3>
                      <p className="mt-2 line-clamp-3 text-sm leading-6 text-brand-muted">
                        {item.summaryZh}
                      </p>
                    </article>
                  ))}
                </div>
              ) : null}
            </div>
          )}
        </div>
      </section>

      {/* 5. Campus benefits — deep editorial detail */}
      <section className="bg-brand-cream">
        <div className="mx-auto max-w-7xl px-4 py-14 md:px-8 md:py-20">
          <div className="max-w-2xl">
            <p className="font-display text-sm tracking-[0.2em] text-brand-teal uppercase">
              {t.benefitsEn}
            </p>
            <h2 className="mt-3 font-serif text-4xl text-brand-ink md:text-5xl">
              {t.benefitsTitle}
            </h2>
            <p className="mt-4 text-base leading-8 text-brand-muted">
              {t.benefitsLead}
            </p>
          </div>

          {items.length ? (
            <div className="mt-12 space-y-0">
              {items.map((item, index) => {
                const detail = paragraphs(item.descriptionZh);
                const gallery = item.galleryUrls.filter(
                  (url) => url && url !== item.coverImageUrl,
                );
                const reverse = index % 2 === 1;

                return (
                  <article
                    key={item.id}
                    id={`benefit-${item.slug}`}
                    className="scroll-mt-28 border-t border-brand-deep/12 py-12 md:py-16"
                  >
                    <div
                      className={`grid gap-8 lg:grid-cols-[1fr_1fr] lg:gap-12 ${
                        reverse ? "lg:[&>div:first-child]:order-2" : ""
                      }`}
                    >
                      <div>
                        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                          <span className="font-display text-sm text-brand-coral">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          <span className="text-xs tracking-[0.14em] text-brand-muted uppercase">
                            {item.categoryNameZh}
                            {item.areaNameZh ? ` · ${item.areaNameZh}` : ""}
                          </span>
                        </div>
                        <h3 className="mt-3 font-serif text-3xl text-brand-ink md:text-4xl">
                          {itemTitle(item, locale)}
                        </h3>
                        {item.summaryZh ? (
                          <p className="mt-4 text-lg leading-8 text-brand-ink/90">
                            {item.summaryZh}
                          </p>
                        ) : null}
                        {detail.length ? (
                          <div className="mt-5 space-y-3 text-sm leading-7 text-brand-muted md:text-base">
                            {detail.map((paragraph, paragraphIndex) => (
                              <p key={`${item.id}-d-${paragraphIndex}`}>
                                {paragraph}
                              </p>
                            ))}
                          </div>
                        ) : null}
                        {item.address ? (
                          <p className="mt-5 text-sm text-brand-ink">
                            {item.address}
                          </p>
                        ) : null}
                        {(item.openHours || item.priceRange) && (
                          <p className="mt-2 text-sm text-brand-muted">
                            {[item.openHours, item.priceRange]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                        )}

                        {item.officialLinks.length ? (
                          <div className="mt-6 flex flex-wrap gap-2">
                            {item.officialLinks.map((link) => (
                              <a
                                key={`${link.label}-${link.url}`}
                                href={link.url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex bg-brand-deep px-3.5 py-2 text-sm text-brand-cream transition-colors hover:bg-brand-teal"
                              >
                                {link.label}
                              </a>
                            ))}
                          </div>
                        ) : null}

                        <div className="mt-5 flex flex-wrap gap-4 text-sm">
                          {item.sourceUrl ? (
                            <a
                              href={item.sourceUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="underline decoration-brand-coral underline-offset-4"
                            >
                              {t.source}
                            </a>
                          ) : null}
                          {item.verifiedAt ? (
                            <span className="text-brand-muted">
                              {t.verified}：{item.verifiedAt}
                            </span>
                          ) : null}
                          <a
                            href={mapsUrl(item)}
                            target="_blank"
                            rel="noreferrer"
                            className="font-medium text-brand-teal"
                          >
                            {t.openNav} →
                          </a>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div
                          className={`relative overflow-hidden bg-brand-peach ${
                            index % 3 === 0
                              ? "aspect-[4/3]"
                              : index % 3 === 1
                                ? "aspect-[5/4]"
                                : "aspect-square"
                          }`}
                        >
                          <Image
                            src={
                              item.coverImageUrl ||
                              illustrationForCategorySlug("life")
                            }
                            alt={itemTitle(item, locale)}
                            fill
                            className="object-cover"
                            sizes="(max-width: 1024px) 100vw, 44vw"
                          />
                          {item.imageCredit ? (
                            <p className="absolute bottom-0 left-0 right-0 bg-brand-deep/65 px-2 py-1 text-[11px] text-brand-cream/85">
                              {item.imageCredit}
                            </p>
                          ) : null}
                        </div>
                        {gallery.length ? (
                          <div className="grid grid-cols-3 gap-2">
                            {gallery.slice(0, 6).map((url) => (
                              <div
                                key={url}
                                className="relative aspect-[4/3] bg-brand-mint/50"
                              >
                                <Image
                                  src={url}
                                  alt=""
                                  fill
                                  className="object-cover"
                                  sizes="140px"
                                />
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="relative hidden aspect-[3/1] overflow-hidden opacity-90 sm:block">
                            <Image
                              src={illustrationForCategorySlug(
                                categoryArt[item.categorySlug || ""] || "life",
                              )}
                              alt=""
                              fill
                              className="object-cover"
                              sizes="420px"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : null}
        </div>
      </section>

      {/* 6. Nationwide deals */}
      <section className="bg-brand-deep text-brand-cream">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-[0.9fr_1.1fr] md:px-8 md:py-20">
          <div>
            <p className="font-display text-sm tracking-[0.2em] text-brand-butter uppercase">
              {t.nationalEn}
            </p>
            <h2 className="mt-3 font-serif text-4xl text-brand-cream md:text-5xl">
              {t.nationalTitle}
            </h2>
            <p className="mt-4 max-w-md text-base leading-8 text-brand-cream/75">
              {t.nationalLead}
            </p>
            <Link
              href="/offers?source=admin_curated"
              className="mt-8 inline-flex border border-brand-butter px-4 py-2.5 text-sm text-brand-butter transition-colors hover:bg-brand-butter hover:text-brand-deep"
            >
              {t.viewAllOffers}
            </Link>
            <div className="relative mt-10 hidden aspect-[4/3] w-48 overflow-hidden md:block">
              <Image
                src="/illustrations/tech.jpg"
                alt=""
                fill
                className="object-cover"
                sizes="192px"
              />
            </div>
          </div>

          <ul className="divide-y divide-brand-cream/15">
            {offers.slice(0, 6).map((offer, index) => (
              <li key={offer.id}>
                <Link
                  href={`/offers/${offer.slug}`}
                  className="group flex items-baseline gap-4 py-5 transition-colors hover:bg-brand-cream/5"
                >
                  <span className="w-8 shrink-0 font-display text-lg text-brand-coral">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-serif text-xl text-brand-cream group-hover:text-brand-butter md:text-2xl">
                      {offerTitle(offer, locale)}
                    </span>
                    <span className="mt-1 block text-sm text-brand-cream/60">
                      {locale === "en" ? "Official curated info" : "官方整理資訊"}
                    </span>
                  </span>
                  <span className="shrink-0 text-brand-butter">→</span>
                </Link>
              </li>
            ))}
            {!offers.length ? (
              <li className="py-6 text-sm text-brand-cream/70">
                {locale === "en"
                  ? "No curated nationwide offers to show yet."
                  : "目前尚無已整理的全國性優惠可顯示。"}
              </li>
            ) : null}
          </ul>
        </div>
      </section>
    </div>
  );
}
