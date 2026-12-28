"use client";

import Link from "next/link";
import { OfferBadges } from "@/components/offers/OfferBadges";
import { OfferVisual } from "@/components/offers/OfferVisual";
import { getCategory, getMerchant } from "@/data/mock";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { localizeCategoryName, localizeOffer } from "@/lib/i18n/localize";
import { presentText } from "@/lib/i18n/to-english";
import { formatOfferPeriod } from "@/lib/offers/labels";
import type { Offer } from "@/lib/types";
import { daysUntil, formatDate } from "@/lib/utils";
import { tReplace } from "@/lib/i18n/dictionary";

type OfferCardProps = {
  offer: Offer;
  layout?: "featured" | "horizontal" | "magazine" | "compact";
};

export function OfferCard({ offer, layout }: OfferCardProps) {
  const { locale, t } = useLocale();
  const variant = layout ?? offer.featuredLayout ?? "compact";
  const localized = localizeOffer(offer, locale);
  const category = getCategory(offer.categoryId);
  const categoryName =
    offer.categoryNameZh && locale === "zh-TW"
      ? offer.categoryNameZh
      : category
        ? localizeCategoryName(category, locale)
        : presentText(locale, offer.categoryNameZh);
  const brand =
    localized.brand ||
    presentText(locale, offer.merchantId ? getMerchant(offer.merchantId)?.nameZh : undefined) ||
    t.partnerMerchant;
  const period = formatOfferPeriod(offer.startsAt, offer.endsAt, locale);
  const remaining = offer.endsAt ? daysUntil(offer.endsAt) : null;

  if (variant === "featured") {
    return (
      <Link
        href={`/offers/${offer.slug}`}
        className="group grid items-center gap-5 sm:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] md:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] md:gap-8"
      >
        <OfferVisual
          offer={offer}
          large
          shape="organic-blob"
          className="aspect-[16/10] w-full sm:aspect-[4/3]"
        />
        <div className="flex min-w-0 flex-col justify-center">
          <OfferBadges offer={offer} className="mb-3" />
          <p className="text-sm text-brand-teal">
            <span className="whitespace-nowrap">{categoryName}</span>
            {" · "}
            <span className="whitespace-nowrap">{brand}</span>
          </p>
          <h3 className="mt-2 font-wenkai text-2xl leading-snug text-brand-deep group-hover:text-brand-teal md:text-3xl">
            {localized.title}
          </h3>
          <p className="mt-3 text-base leading-7 text-brand-muted">
            {localized.summary}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-brand-butter/80 px-4 py-1.5 text-sm text-brand-deep">
              {localized.discountLabel}
            </span>
            {remaining !== null ? (
              <span className="text-sm text-brand-muted">
                {tReplace(t.remainingDays, { n: remaining })}
              </span>
            ) : (
              <span className="text-sm text-brand-muted">{period}</span>
            )}
          </div>
        </div>
      </Link>
    );
  }

  if (variant === "horizontal") {
    return (
      <Link
        href={`/offers/${offer.slug}`}
        className="group grid grid-cols-[5.5rem_minmax(0,1fr)] items-center gap-4 border-b border-brand-deep/8 py-4 md:grid-cols-[6.5rem_minmax(0,1fr)]"
      >
        <OfferVisual offer={offer} shape="rounded-full" className="aspect-square w-full" />
        <div className="min-w-0">
          <p className="text-sm text-brand-teal">{brand}</p>
          <h3 className="mt-1 font-wenkai text-xl leading-snug text-brand-deep group-hover:text-brand-teal">
            {localized.title}
          </h3>
          <p className="mt-1 line-clamp-2 text-sm leading-6 text-brand-muted">
            {localized.summary}
          </p>
          <p className="mt-2 inline-flex rounded-full bg-brand-sage/25 px-3 py-1 text-sm text-brand-deep">
            {localized.discountLabel}
          </p>
        </div>
      </Link>
    );
  }

  return (
    <Link href={`/offers/${offer.slug}`} className="group flex h-full flex-col">
      <OfferVisual
        offer={offer}
        className="aspect-[5/4] min-h-[10rem]"
      />
      <div className="flex flex-1 flex-col pt-4">
        <OfferBadges offer={offer} />
        <p className="mt-3 text-sm text-brand-coral">
          <span className="whitespace-nowrap">{categoryName}</span>
          {" · "}
          <span className="whitespace-nowrap">{brand}</span>
        </p>
        <h3 className="mt-1 font-wenkai text-xl leading-snug text-brand-deep group-hover:text-brand-teal">
          {localized.title}
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-6 text-brand-muted">
          {localized.summary}
        </p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <span className="rounded-full bg-brand-butter/75 px-3 py-1 text-sm text-brand-deep">
            {localized.discountLabel}
          </span>
          <span className="text-xs text-brand-muted">
            {offer.endsAt
              ? `${locale === "en" ? "Until" : "至"} ${formatDate(offer.endsAt, locale)}`
              : t.periodByOfficial}
          </span>
        </div>
      </div>
    </Link>
  );
}
