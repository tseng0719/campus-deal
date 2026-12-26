"use client";

import Link from "next/link";
import { OfferCard } from "@/components/offers/OfferCard";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { categories } from "@/data/mock";
import { tReplace } from "@/lib/i18n/dictionary";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { localizeCategoryName, localizePlace } from "@/lib/i18n/localize";
import type { Offer, University } from "@/lib/types";

type OffersExplorerProps = {
  offers: Offer[];
  universities: University[];
  regions: string[];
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
  "rounded-full bg-brand-surface px-4 py-2.5 text-base text-brand-ink outline-none";

export function OffersExplorer({
  offers,
  universities,
  regions,
  params,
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
        <select
          name="source"
          defaultValue={params.source ?? ""}
          className={fieldClass}
        >
          <option value="">{t.allSources}</option>
          <option value="admin_curated">{t.sourceOfficial}</option>
          <option value="merchant">{t.sourcePartner}</option>
        </select>
        <select
          name="channel"
          defaultValue={params.channel ?? ""}
          className={fieldClass}
        >
          <option value="">{locale === "en" ? "Online / offline" : "線上／實體"}</option>
          <option value="online">{locale === "en" ? "Online" : "線上使用"}</option>
          <option value="offline">{locale === "en" ? "In person" : "實體使用"}</option>
        </select>
        <select
          name="redemption"
          defaultValue={params.redemption ?? ""}
          className={fieldClass}
        >
          <option value="">{t.allRedemptions}</option>
          <option value="external_link">{t.goOfficialSite}</option>
          <option value="show_student_id">
            {locale === "en" ? "Student ID" : "出示學生證"}
          </option>
          <option value="howto">{t.viewHowTo}</option>
          <option value="official_code">{t.viewOfficialCode}</option>
          <option value="platform_coupon">{t.claimCoupon}</option>
        </select>
        <select
          name="university"
          defaultValue={params.university ?? ""}
          className={fieldClass}
        >
          <option value="">{locale === "en" ? "All schools" : "全部學校"}</option>
          {universities.map((u) => (
            <option key={u.id} value={u.id}>
              {locale === "en" ? u.nameEn || u.nameZh : u.nameZh}
            </option>
          ))}
        </select>
        <select
          name="region"
          defaultValue={params.region ?? ""}
          className={fieldClass}
        >
          <option value="">{locale === "en" ? "All regions" : "全部地區"}</option>
          {regions.map((region) => (
            <option key={region} value={region}>
              {localizePlace(region, locale)}
            </option>
          ))}
        </select>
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

      <div className="mb-8 flex gap-4 overflow-x-auto pb-2">
        <Link
          href="/offers"
          className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-sm ${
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
            className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-3 py-2 text-sm ${
              params.category === category.slug
                ? "bg-brand-sage/40 text-brand-deep"
                : "text-brand-deep hover:bg-brand-sage/20"
            }`}
          >
            <CategoryIcon name={category.slug} className="h-7 w-7" />
            {localizeCategoryName(category, locale)}
          </Link>
        ))}
      </div>

      <p className="mb-8 text-sm text-brand-muted">
        {tReplace(t.offerCount, { n: offers.length })}
      </p>

      {featured ? (
        <div className="mb-12">
          <OfferCard offer={featured} layout="featured" />
        </div>
      ) : (
        <p className="py-16 text-center text-brand-muted">
          {locale === "en" ? "No matching deals." : "目前沒有符合的優惠。"}
        </p>
      )}

      <div>
        {rest.map((offer, index) => (
          <div key={offer.id} className={index % 5 === 0 ? "py-6" : ""}>
            <OfferCard
              offer={offer}
              layout={index % 5 === 0 ? "featured" : "horizontal"}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
