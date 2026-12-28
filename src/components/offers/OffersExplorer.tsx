"use client";

import Link from "next/link";
import type { SelectHTMLAttributes } from "react";
import { OfferCard } from "@/components/offers/OfferCard";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { categories } from "@/data/mock";
import { tReplace } from "@/lib/i18n/dictionary";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { localizeCategoryName, localizePlace } from "@/lib/i18n/localize";
import { presentText } from "@/lib/i18n/to-english";
import { dealTypeLabel } from "@/lib/offers/deal-type";
import type { Offer, University } from "@/lib/types";

type OffersExplorerProps = {
  offers: Offer[];
  universities: University[];
  regions: string[];
  categoryPhotos?: Record<string, string>;
  params: {
    category?: string;
    q?: string;
    source?: string;
    redemption?: string;
    university?: string;
    region?: string;
    channel?: string;
  };
};

const fieldClass =
  "w-full min-w-0 rounded-full bg-brand-surface px-4 py-2.5 text-base text-brand-ink outline-none";

const selectClass = `${fieldClass} appearance-none truncate pr-10`;

function FilterSelect(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative min-w-0">
      <select {...props} className={selectClass} />
      <svg
        aria-hidden
        viewBox="0 0 12 8"
        className="pointer-events-none absolute right-4 top-1/2 h-2 w-3 -translate-y-1/2 text-brand-deep"
      >
        <path d="M1 1.5l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    </div>
  );
}

export function OffersExplorer({
  offers,
  universities,
  regions,
  params,
  categoryPhotos = {},
}: OffersExplorerProps) {
  const { locale, t } = useLocale();
  const featured =
    offers.find(
      (o) => o.sourceType === "admin_curated" && o.featuredLayout === "featured",
    ) ??
    offers.find((o) => o.featuredLayout === "featured") ??
    offers[0];
  const rest = offers.filter((o) => o.id !== featured?.id);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:px-6 md:py-14">
      <SectionHeading
        title={t.exploreTitle}
        description={t.exploreDesc}
      />

      <form className="mb-8 grid gap-3 md:grid-cols-2 lg:grid-cols-4">
        <input
          name="q"
          defaultValue={params.q}
          placeholder={t.searchPlaceholder}
          className={`${fieldClass} md:col-span-2`}
        />
        <FilterSelect
          name="source"
          defaultValue={params.source ?? ""}
        >
          <option value="">{t.allSources}</option>
          <option value="admin_curated">{dealTypeLabel("official_curated", locale === "en")}</option>
          <option value="merchant_deal">{dealTypeLabel("merchant_deal", locale === "en")}</option>
          <option value="campus_partnership">{dealTypeLabel("campus_partnership", locale === "en")}</option>
          <option value="merchant">{locale === "en" ? "All merchant offers" : "所有商家優惠"}</option>
        </FilterSelect>
        <FilterSelect
          name="channel"
          defaultValue={params.channel ?? ""}
        >
          <option value="">{locale === "en" ? "Online / offline" : "線上／實體"}</option>
          <option value="online">{locale === "en" ? "Online" : "線上使用"}</option>
          <option value="offline">{locale === "en" ? "In person" : "實體使用"}</option>
        </FilterSelect>
        <FilterSelect
          name="redemption"
          defaultValue={params.redemption ?? ""}
        >
          <option value="">{t.allRedemptions}</option>
          <option value="external_link">{t.goOfficialSite}</option>
          <option value="show_student_id">
            {locale === "en" ? "Student ID" : "出示學生證"}
          </option>
          <option value="howto">{t.viewHowTo}</option>
          <option value="official_code">{t.viewOfficialCode}</option>
          <option value="platform_coupon">{t.claimCoupon}</option>
        </FilterSelect>
        <FilterSelect
          name="university"
          defaultValue={params.university ?? ""}
        >
          <option value="">{locale === "en" ? "All schools" : "全部學校"}</option>
          {universities.map((u) => (
            <option key={u.id} value={u.id}>
              {locale === "en" ? presentText("en", u.nameZh, u.nameEn) : u.nameZh}
            </option>
          ))}
        </FilterSelect>
        <FilterSelect
          name="region"
          defaultValue={params.region ?? ""}
        >
          <option value="">{locale === "en" ? "All regions" : "全部地區"}</option>
          {regions.map((region) => (
            <option key={region} value={region}>
              {localizePlace(region, locale)}
            </option>
          ))}
        </FilterSelect>
        <button
          type="submit"
          className="rounded-full bg-brand-deep px-5 py-2.5 text-base text-brand-cream hover:bg-brand-teal"
        >
          {t.filter}
        </button>
        {params.category ? (
          <input type="hidden" name="category" value={params.category} />
        ) : null}
      </form>

      <nav
        aria-label={locale === "en" ? "Categories" : "分類"}
        className="mb-6 flex flex-wrap gap-2"
      >
        <Link
          href="/offers"
          className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-4 py-2 text-sm ${
            !params.category
              ? "bg-brand-sage/40 text-brand-deep"
              : "text-brand-deep hover:bg-brand-sage/20"
          }`}
        >
          {t.all}
        </Link>
        {categories.map((category) => (
          <Link
            key={category.id}
            href={`/offers?category=${category.slug}`}
            className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full py-1.5 pl-1.5 pr-3.5 text-sm ${
              params.category === category.slug
                ? "bg-brand-sage/40 text-brand-deep"
                : "bg-brand-surface/70 text-brand-deep hover:bg-brand-sage/20"
            }`}
          >
            <CategoryIcon name={category.slug} photoUrl={categoryPhotos[category.slug]} className="h-8 w-8" />
            {localizeCategoryName(category, locale)}
          </Link>
        ))}
      </nav>

      <p className="mb-6 text-sm text-brand-muted">
        {tReplace(t.offerCount, { n: offers.length })}
      </p>

      {featured ? (
        <div className="mb-8 border-b border-brand-deep/8 pb-8">
          <OfferCard offer={featured} layout="featured" />
        </div>
      ) : (
        <p className="py-16 text-center text-brand-muted">
          {locale === "en" ? "No matching deals." : "目前沒有符合的優惠。"}
        </p>
      )}

      <div className="grid gap-x-10 md:grid-cols-2">
        {rest.map((offer) => (
          <OfferCard key={offer.id} offer={offer} layout="horizontal" />
        ))}
      </div>
    </div>
  );
}
