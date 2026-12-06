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
    crumb: "校園優惠",
    heroTitle: "輔大學生優惠",
    heroEn: "FJU Student Deals",
    heroLead: "整理可確認的學生折扣與校園福利。",
    all: "全部",
    search: "搜尋優惠",
    listTitle: "學生優惠",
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
    photoCredit: "Photo by Chen Liang-Dao",
  },
  en: {
    crumb: "Campus Deals",
    heroTitle: "FJU Student Deals",
    heroEn: "FJU Student Deals",
    heroLead: "Verified student discounts and campus benefits.",
    all: "All",
    search: "Search deals",
    listTitle: "Student deals",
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
    <div className="bg-brand-cream text-brand-ink">
      {/* Simple photo hero */}
      <section className="border-b border-brand-deep/10">
        <div className="relative aspect-[21/9] min-h-[200px] w-full md:min-h-[280px]">
          <Image
            src="/campus/fju/hero-plaza.png"
            alt={
              locale === "en"
                ? "Fu Jen Catholic University campus"
                : "輔仁大學校園"
            }
            fill
            priority
            className="object-cover object-[50%_40%]"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-brand-deep/70 via-brand-deep/25 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 mx-auto max-w-[1100px] px-4 pb-6 md:px-6 md:pb-8">
            <p className="text-sm text-brand-cream/75">
              <Link href="/campus-life" className="hover:text-brand-butter">
                {t.crumb}
              </Link>
              <span className="mx-2 opacity-50">/</span>
              {locale === "en" ? university.nameEn : university.nameZh}
            </p>
            <h1 className="mt-2 font-serif text-3xl text-brand-cream md:text-4xl">
              {t.heroTitle}
            </h1>
            <p className="mt-1 text-sm tracking-[0.16em] text-brand-coral">
              {t.heroEn}
            </p>
            <p className="mt-2 max-w-xl text-sm text-brand-cream/85">
              {t.heroLead}
            </p>
            <p className="mt-3 text-[11px] text-brand-cream/55">
              {t.photoCredit}
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1100px] px-4 py-8 md:px-6 md:py-10">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1 text-sm">
            <Link
              href={hrefFor(slug, { q: filters.q })}
              className={`px-3 py-1.5 ${
                !filters.category
                  ? "bg-brand-deep text-brand-cream"
                  : "text-brand-muted hover:text-brand-ink"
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
                className={`px-3 py-1.5 ${
                  filters.category === category.slug
                    ? "bg-brand-coral text-brand-ink"
                    : "text-brand-muted hover:text-brand-ink"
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
            className="flex w-full max-w-xs items-center gap-2 border border-brand-deep/15 bg-white px-3 py-2"
          >
            <input
              name="q"
              type="search"
              defaultValue={filters.q ?? ""}
              placeholder={t.search}
              className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-brand-muted/70"
            />
          </form>
        </div>

        <section className="mt-10">
          <h2 className="font-serif text-2xl text-brand-ink">{t.listTitle}</h2>
          {items.length ? (
            <ol className="mt-4 divide-y divide-brand-deep/10">
              {items.map((item, index) => (
                <li
                  key={item.id}
                  id={`deal-${item.slug}`}
                  className="grid grid-cols-12 gap-4 py-7 md:gap-6"
                >
                  <div className="col-span-12 sm:col-span-4 md:col-span-3">
                    <div className="relative aspect-[4/3] overflow-hidden bg-brand-peach">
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
                        sizes="280px"
                      />
                    </div>
                  </div>
                  <div className="col-span-12 sm:col-span-8 md:col-span-9">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-xs tracking-[0.12em] text-brand-muted">
                          {String(index + 1).padStart(2, "0")} ·{" "}
                          {item.dealKind === "partner"
                            ? t.partner
                            : t.publicInfo}
                        </p>
                        <h3 className="mt-1 font-serif text-xl text-brand-ink md:text-2xl">
                          {item.brandNameZh || item.nameZh}
                        </h3>
                      </div>
                      <p className="font-serif text-2xl text-brand-coral md:text-3xl">
                        {item.discountLabel}
                      </p>
                    </div>
                    <p className="mt-3 text-sm leading-7 text-brand-muted">
                      {item.summaryZh}
                    </p>
                    <div className="mt-4 space-y-1 text-sm text-brand-muted">
                      {item.eligibilityZh ? (
                        <p>
                          <span className="text-brand-ink">{t.eligibility}：</span>
                          {item.eligibilityZh}
                        </p>
                      ) : null}
                      {item.periodNoteZh || item.openHours ? (
                        <p>
                          <span className="text-brand-ink">{t.period}：</span>
                          {item.periodNoteZh || item.openHours}
                        </p>
                      ) : null}
                      {item.howToUseZh ? (
                        <p>
                          <span className="text-brand-ink">{t.howTo}：</span>
                          {item.howToUseZh}
                        </p>
                      ) : null}
                      {item.sourceUrl ? (
                        <p>
                          <span className="text-brand-ink">{t.source}：</span>
                          <a
                            href={item.sourceUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="underline decoration-brand-coral underline-offset-4"
                          >
                            {locale === "en" ? "Open" : "查看"}
                          </a>
                          {item.verifiedAt
                            ? ` · ${t.verified} ${item.verifiedAt}`
                            : ""}
                        </p>
                      ) : null}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-6 text-brand-muted">{t.empty}</p>
          )}
        </section>
      </div>

      <section className="border-t border-brand-deep/10 bg-brand-deep text-brand-cream">
        <div className="mx-auto max-w-[1100px] px-4 py-10 md:px-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="font-serif text-2xl text-brand-cream">
              {t.nationalTitle}
            </h2>
            <Link
              href="/offers?source=admin_curated"
              className="text-sm text-brand-butter underline underline-offset-4"
            >
              {t.viewAll}
            </Link>
          </div>
          <ul className="mt-5 divide-y divide-brand-cream/15">
            {offers.slice(0, 6).map((offer) => (
              <li key={offer.id}>
                <Link
                  href={`/offers/${offer.slug}`}
                  className="flex items-baseline justify-between gap-4 py-4 hover:text-brand-butter"
                >
                  <span className="font-serif text-lg">
                    {offerTitle(offer, locale)}
                  </span>
                  <span className="shrink-0 text-brand-coral">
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
