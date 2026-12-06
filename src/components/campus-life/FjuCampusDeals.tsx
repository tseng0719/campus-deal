"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent } from "react";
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
    crumbHome: "首頁",
    heroEyebrow: "FJU STUDENT DEALS",
    heroTitle: "輔大學生優惠",
    heroLead: "把學生證拿出來，生活就能少花一點。",
    all: "全部",
    search: "搜尋優惠",
    welfare: "校園福利",
    viewDetail: "查看詳細資訊 →",
    moreTitle: "更多學生優惠",
    nationalTitle: "全國學生優惠",
    viewAll: "查看全部",
    empty: "這個條件下尚無已上架的學生優惠。",
    publicInfo: "公開優惠",
    partner: "平台合作",
    eligibility: "適用",
    period: "期限",
    howTo: "用法",
    source: "來源",
    verified: "查證",
  },
  en: {
    crumbHome: "Home",
    heroEyebrow: "FJU STUDENT DEALS",
    heroTitle: "FJU Student Deals",
    heroLead: "Flash your student ID — spend a little less on campus life.",
    all: "All",
    search: "Search deals",
    welfare: "Campus benefits",
    viewDetail: "View details →",
    moreTitle: "More student deals",
    nationalTitle: "Nationwide deals",
    viewAll: "View all",
    empty: "No published student deals for this filter.",
    publicInfo: "Public info",
    partner: "Partner",
    eligibility: "Who",
    period: "When",
    howTo: "How",
    source: "Source",
    verified: "Verified",
  },
} as const;

function hrefFor(
  slug: string,
  next: { category?: string; q?: string },
) {
  const params = new URLSearchParams();
  if (next.category) params.set("category", next.category);
  if (next.q) params.set("q", next.q);
  const q = params.toString();
  return q ? `/campus-life/${slug}?${q}` : `/campus-life/${slug}`;
}

function offerTitle(offer: Offer, locale: "zh-TW" | "en") {
  return locale === "en" && offer.titleEn ? offer.titleEn : offer.titleZh;
}

function ScribbleUnderline({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 220 12"
      fill="none"
      aria-hidden
    >
      <path
        d="M2 8C28 3 52 10 78 6C104 2 128 9 154 5C178 2 198 8 218 4"
        stroke="#E6B94E"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

function HandLine({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 1200 8"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden
    >
      <path
        d="M0 4C120 1 240 7 360 3C480 0 600 7 720 3C840 0 960 6 1080 3C1140 1 1170 5 1200 4"
        stroke="#194B48"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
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

  const activeCategories = categories.filter((category) =>
    allItems.some((item) => item.categorySlug === category.slug),
  );

  const featured =
    items.find((item) => item.slug === "fju-freedge") || items[0];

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
    <div className="bg-[#faf7ed] text-[#3d4a46]">
      <div className="mx-auto max-w-[1080px] px-4 pb-12 pt-6 md:px-6 md:pt-8">
        {/* Breadcrumb */}
        <p className="flex flex-wrap items-center gap-2 text-sm text-[#7a8782]">
          <Link href="/" className="inline-flex items-center gap-1.5 hover:text-[#194b48]">
            <span aria-hidden className="text-base leading-none">
              ⌂
            </span>
            {t.crumbHome}
          </Link>
          <span className="opacity-40">›</span>
          <Link href="/campus-life" className="hover:text-[#194b48]">
            {locale === "en" ? "Campus Deals" : "校園優惠"}
          </Link>
          <span className="opacity-40">›</span>
          <span className="text-[#194b48]">
            {locale === "en" ? university.nameEn : university.nameZh}
          </span>
        </p>

        {/* Hero */}
        <section className="mt-8 grid items-center gap-8 md:grid-cols-[1.05fr_0.95fr] md:gap-6">
          <div>
            <p className="text-xs tracking-[0.22em] text-[#7a8782]">
              {t.heroEyebrow}
            </p>
            <h1 className="relative mt-3 inline-block font-serif text-[clamp(2.2rem,5vw,3.4rem)] leading-tight text-[#194b48]">
              {t.heroTitle}
              <ScribbleUnderline className="absolute -bottom-1 left-0 w-[min(100%,14rem)]" />
            </h1>
            <p className="mt-5 max-w-md text-base leading-8 text-[#5c6964]">
              {t.heroLead}
            </p>
          </div>

          <div className="relative mx-auto h-[220px] w-full max-w-md sm:h-[260px]">
            <div className="absolute left-[8%] top-[8%] h-28 w-28 rotate-[-6deg] overflow-hidden rounded-[1.2rem] border border-[#d7e0dc] bg-white shadow-[2px_3px_0_rgba(25,75,72,0.06)] sm:h-32 sm:w-32">
              <Image
                src="/illustrations/learning.jpg"
                alt=""
                fill
                className="object-cover"
                sizes="128px"
              />
            </div>
            <div className="absolute right-[6%] top-0 h-32 w-36 rotate-[5deg] overflow-hidden rounded-[1.4rem] border border-[#ead9cf] bg-white shadow-[2px_3px_0_rgba(230,139,105,0.12)] sm:h-36 sm:w-40">
              <Image
                src="/illustrations/life.jpg"
                alt=""
                fill
                className="object-cover"
                sizes="160px"
              />
            </div>
            <div className="absolute bottom-[4%] left-[18%] h-28 w-40 rotate-[-2deg] overflow-hidden rounded-[1.3rem] border border-[#e6d7b8] bg-white shadow-[2px_3px_0_rgba(230,185,78,0.15)] sm:h-32 sm:w-44">
              <Image
                src="/illustrations/food.jpg"
                alt=""
                fill
                className="object-cover"
                sizes="176px"
              />
            </div>
            <div className="absolute bottom-[18%] right-[10%] h-20 w-20 rotate-[8deg] overflow-hidden rounded-full border border-[#d7e0dc] bg-[#f3eee2] sm:h-24 sm:w-24">
              <Image
                src="/illustrations/leisure.jpg"
                alt=""
                fill
                className="object-cover"
                sizes="96px"
              />
            </div>
          </div>
        </section>

        <HandLine className="mt-8 h-2 w-full" />

        {/* Soft filters + search */}
        <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-x-1 gap-y-2 text-sm">
            <Link
              href={hrefFor(slug, { q: filters.q })}
              className={`rounded-full px-4 py-1.5 transition-colors ${
                !filters.category
                  ? "bg-[#e68b69] text-white"
                  : "text-[#5c6964] hover:text-[#194b48]"
              }`}
            >
              {t.all}
            </Link>
            {activeCategories.map((category, index) => (
              <span key={category.id} className="inline-flex items-center">
                <span className="mx-2 hidden h-4 w-px bg-[#cfd8d4] sm:inline-block" />
                <Link
                  href={hrefFor(slug, {
                    category: category.slug,
                    q: filters.q,
                  })}
                  className={`rounded-full px-3 py-1.5 transition-colors ${
                    filters.category === category.slug
                      ? "bg-[#e68b69] text-white"
                      : "text-[#5c6964] hover:text-[#194b48]"
                  }`}
                >
                  {locale === "en"
                    ? category.nameEn || category.nameZh
                    : category.nameZh}
                </Link>
                {index === activeCategories.length - 1 ? null : null}
              </span>
            ))}
          </div>

          <form
            onSubmit={onSearch}
            className="flex w-full max-w-xs items-center gap-2 rounded-full border border-[#d7e0dc] bg-white px-3 py-2 lg:w-auto"
          >
            <span aria-hidden className="text-[#7a8782]">
              ⌕
            </span>
            <input
              name="q"
              type="search"
              defaultValue={filters.q ?? ""}
              placeholder={t.search}
              className="min-w-0 flex-1 bg-transparent text-sm text-[#3d4a46] outline-none placeholder:text-[#9aa5a0]"
            />
          </form>
        </div>

        {/* Featured welfare block */}
        {featured ? (
          <section className="mt-12">
            <div className="flex items-end gap-3">
              <div className="relative inline-block">
                <h2 className="font-serif text-2xl text-[#194b48] md:text-3xl">
                  {t.welfare}
                </h2>
                <ScribbleUnderline className="mt-1 w-28" />
              </div>
              <div className="relative mb-1 h-10 w-10 overflow-hidden rounded-md">
                <Image
                  src="/illustrations/travel.jpg"
                  alt=""
                  fill
                  className="object-cover"
                  sizes="40px"
                />
              </div>
            </div>

            <div className="mt-8 grid items-center gap-8 md:grid-cols-[0.9fr_1.1fr_0.35fr]">
              <div className="relative mx-auto aspect-square w-full max-w-[260px] overflow-hidden rounded-[2rem] border border-[#e6d7b8] bg-[#fffaf1]">
                <Image
                  src={
                    featured.coverImageUrl ||
                    illustrationForCategorySlug("food")
                  }
                  alt={featured.brandNameZh || featured.nameZh}
                  fill
                  className="object-cover"
                  sizes="260px"
                />
              </div>

              <div>
                <p className="text-xs tracking-[0.16em] text-[#e68b69]">
                  {featured.discountLabel}
                  <span className="mx-2 text-[#cfd8d4]">·</span>
                  {featured.dealKind === "partner" ? t.partner : t.publicInfo}
                </p>
                <h3 className="mt-2 font-serif text-3xl leading-snug text-[#194b48] md:text-4xl">
                  {featured.brandNameZh || featured.nameZh}
                </h3>
                <p className="mt-3 max-w-lg text-base leading-8 text-[#5c6964]">
                  {featured.summaryZh}
                </p>
                <a
                  href={`#deal-${featured.slug}`}
                  className="mt-5 inline-flex text-sm text-[#e68b69] underline decoration-[#e68b69]/70 underline-offset-6"
                >
                  {t.viewDetail}
                </a>
              </div>

              <div className="hidden flex-col items-center gap-6 border-l border-dashed border-[#cfd8d4] pl-5 md:flex">
                <div className="relative h-20 w-16 overflow-hidden rounded-lg">
                  <Image
                    src="/illustrations/learning.jpg"
                    alt=""
                    fill
                    className="object-cover"
                    sizes="64px"
                  />
                </div>
                <div className="relative h-16 w-12 overflow-hidden rounded-lg">
                  <Image
                    src="/illustrations/life.jpg"
                    alt=""
                    fill
                    className="object-cover"
                    sizes="48px"
                  />
                </div>
              </div>
            </div>
          </section>
        ) : null}

        <HandLine className="mt-12 h-2 w-full opacity-80" />

        {/* Deal list */}
        <section className="mt-10">
          <h2 className="relative inline-block font-serif text-2xl text-[#194b48]">
            {t.moreTitle}
            <ScribbleUnderline className="mt-1 w-24" />
          </h2>

          {items.length ? (
            <ol className="mt-6 space-y-0">
              {items.map((item, index) => (
                <li
                  key={item.id}
                  id={`deal-${item.slug}`}
                  className="scroll-mt-28 grid grid-cols-12 gap-4 border-b border-dashed border-[#d7e0dc] py-7 md:gap-6"
                >
                  <div className="col-span-12 flex gap-3 sm:col-span-4 md:col-span-3">
                    <span className="mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#e68b69] text-xs font-medium text-white">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#ead9cf] bg-[#fffaf1]">
                      <Image
                        src={
                          item.coverImageUrl ||
                          illustrationForCategorySlug(
                            item.categorySlug || "life",
                          )
                        }
                        alt={item.brandNameZh || item.nameZh}
                        fill
                        className="object-cover"
                        sizes="220px"
                      />
                    </div>
                  </div>

                  <div className="col-span-12 sm:col-span-8 md:col-span-9">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-xs tracking-[0.14em] text-[#9aa5a0]">
                          {item.dealKind === "partner"
                            ? t.partner
                            : t.publicInfo}
                        </p>
                        <h3 className="mt-1 font-serif text-xl text-[#194b48] md:text-2xl">
                          {item.brandNameZh || item.nameZh}
                        </h3>
                      </div>
                      <p className="font-serif text-2xl text-[#e68b69] md:text-3xl">
                        {item.discountLabel}
                      </p>
                    </div>
                    <p className="mt-3 text-sm leading-7 text-[#5c6964]">
                      {item.summaryZh}
                    </p>
                    <div className="mt-4 space-y-1 text-sm text-[#6a7772]">
                      {item.eligibilityZh ? (
                        <p>
                          <span className="text-[#194b48]">{t.eligibility}：</span>
                          {item.eligibilityZh}
                        </p>
                      ) : null}
                      {item.periodNoteZh || item.openHours ? (
                        <p>
                          <span className="text-[#194b48]">{t.period}：</span>
                          {item.periodNoteZh || item.openHours}
                        </p>
                      ) : null}
                      {item.howToUseZh ? (
                        <p>
                          <span className="text-[#194b48]">{t.howTo}：</span>
                          {item.howToUseZh}
                        </p>
                      ) : null}
                      {item.sourceUrl ? (
                        <p>
                          <span className="text-[#194b48]">{t.source}：</span>
                          <a
                            href={item.sourceUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="underline decoration-[#e68b69] underline-offset-4"
                          >
                            {locale === "en" ? "Open" : "查看"}
                          </a>
                          {item.verifiedAt
                            ? ` · ${t.verified} ${item.verifiedAt}`
                            : ""}
                        </p>
                      ) : null}
                    </div>
                    {item.officialLinks.length ? (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {item.officialLinks.slice(0, 3).map((link) => (
                          <a
                            key={`${link.label}-${link.url}`}
                            href={link.url}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-full border border-[#194b48]/25 px-3 py-1 text-xs text-[#194b48] hover:border-[#194b48] hover:bg-[#194b48] hover:text-[#faf7ed]"
                          >
                            {link.label}
                          </a>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-8 text-[#6a7772]">{t.empty}</p>
          )}

        </section>
      </div>

      {/* Nationwide soft strip */}
      <section className="border-t border-[#e4ebe8] bg-[#f3eee2]">
        <div className="mx-auto max-w-[1080px] px-4 py-10 md:px-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="relative inline-block font-serif text-2xl text-[#194b48]">
              {t.nationalTitle}
              <ScribbleUnderline className="mt-1 w-24" />
            </h2>
            <Link
              href="/offers?source=admin_curated"
              className="text-sm text-[#e68b69] underline underline-offset-4"
            >
              {t.viewAll}
            </Link>
          </div>
          <ul className="mt-6 grid gap-3 md:grid-cols-2">
            {offers.slice(0, 6).map((offer, index) => (
              <li key={offer.id}>
                <Link
                  href={`/offers/${offer.slug}`}
                  className="flex items-center gap-3 rounded-2xl border border-[#e4ebe8] bg-[#faf7ed] px-3 py-3 hover:border-[#e68b69]"
                >
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#194b48] text-[11px] text-[#faf7ed]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0 flex-1 truncate font-serif text-base text-[#194b48]">
                    {offerTitle(offer, locale)}
                  </span>
                  <span className="shrink-0 font-serif text-lg text-[#e68b69]">
                    {offer.discountLabel || "→"}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
