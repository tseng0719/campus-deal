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
    <div className="mx-auto max-w-6xl px-4 py-12 md:px-6 md:py-16">
      <SectionHeading
        eyebrow="EXPLORE"
        title={t.exploreTitle}
        description={t.exploreDesc}
      />

      <form className="mb-8 grid gap-3 border border-brand-deep/10 bg-[#F3EFE3] p-4 md:grid-cols-2 lg:grid-cols-4 md:p-5">
        <input
          name="q"
          defaultValue={params.q}
          placeholder={t.searchPlaceholder}
          className="border border-brand-deep/15 bg-brand-cream px-3 py-2.5 text-base outline-none focus:border-brand-teal md:col-span-2"
        />
        <select
          name="source"
          defaultValue={params.source ?? ""}
          className="border border-brand-deep/15 bg-brand-cream px-3 py-2.5 text-base outline-none focus:border-brand-teal"
        >
          <option value="">{t.allSources}</option>
          <option value="admin_curated">{t.sourceOfficial}</option>
          <option value="merchant">{t.sourcePartner}</option>
        </select>
        <select
          name="channel"
          defaultValue={params.channel ?? ""}
          className="border border-brand-deep/15 bg-brand-cream px-3 py-2.5 text-base outline-none focus:border-brand-teal"
        >
          <option value="">{locale === "en" ? "Online / offline" : "線上／實體"}</option>
          <option value="online">{locale === "en" ? "Online" : "線上使用"}</option>
          <option value="offline">{locale === "en" ? "In person" : "實體使用"}</option>
        </select>
        <select
          name="redemption"
          defaultValue={params.redemption ?? ""}
          className="border border-brand-deep/15 bg-brand-cream px-3 py-2.5 text-base outline-none focus:border-brand-teal"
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
          className="border border-brand-deep/15 bg-brand-cream px-3 py-2.5 text-base outline-none focus:border-brand-teal"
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
          className="border border-brand-deep/15 bg-brand-cream px-3 py-2.5 text-base outline-none focus:border-brand-teal"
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
          className="bg-brand-deep px-5 py-2.5 text-base text-brand-cream"
        >
          {t.filter}
        </button>
        {params.category ? (
          <input type="hidden" name="category" value={params.category} />
        ) : null}
      </form>

      <div className="mb-10 flex gap-3 overflow-x-auto pb-2">
        <Link
          href="/offers"
          className={`shrink-0 whitespace-nowrap border px-3 py-1.5 text-base ${
            !params.category
              ? "border-brand-deep bg-brand-deep text-brand-cream"
              : "border-brand-deep/20 text-brand-deep"
          }`}
        >
          {t.all}
        </Link>
        {categories.map((category) => (
          <Link
            key={category.id}
            href={`/offers?category=${category.slug}`}
            className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap border px-3 py-1.5 text-base ${
              params.category === category.slug
                ? "border-brand-deep bg-brand-deep text-brand-cream"
                : "border-brand-deep/20 text-brand-deep"
            }`}
          >
            <CategoryIcon name={category.icon} className="h-4 w-4" />
            {localizeCategoryName(category, locale)}
          </Link>
        ))}
      </div>

      <p className="mb-6 text-base text-brand-deep/55">
        {tReplace(t.offerCount, { n: offers.length })}
      </p>

      {featured ? (
        <div className="mb-12">
          <OfferCard offer={featured} layout="featured" />
        </div>
      ) : (
        <p className="py-16 text-center text-brand-deep/60">
          {locale === "en" ? "No matching deals." : "目前沒有符合的優惠。"}
        </p>
      )}

      <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-3">
        {rest.map((offer, index) => (
          <OfferCard
            key={offer.id}
            offer={offer}
            layout={
              offer.sourceType === "admin_curated"
                ? index % 2 === 0
                  ? "magazine"
                  : "compact"
                : index % 3 === 0
                  ? "magazine"
                  : "compact"
            }
          />
        ))}
      </div>
    </div>
  );
}
