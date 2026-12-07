"use client";

import Link from "next/link";
import { OfferBadges } from "@/components/offers/OfferBadges";
import { OfferVisual } from "@/components/offers/OfferVisual";
import { getCategory, getMerchant } from "@/data/mock";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { localizeCategoryName, localizeOffer } from "@/lib/i18n/localize";
import { formatOfferPeriod } from "@/lib/offers/labels";
import type { Offer } from "@/lib/types";
import { daysUntil, formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";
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
        : offer.categoryNameZh;
  const brand =
    localized.brand ||
    (offer.merchantId ? getMerchant(offer.merchantId)?.nameZh : undefined) ||
    t.partnerMerchant;
  const period = formatOfferPeriod(offer.startsAt, offer.endsAt, locale);
  const remaining = offer.endsAt ? daysUntil(offer.endsAt) : null;

  if (variant === "featured") {
    return (
      <Link
        href={`/offers/${offer.slug}`}
        className="group grid overflow-hidden border-y border-brand-deep/10 md:grid-cols-[1.15fr_0.85fr]"
      >
        <OfferVisual offer={offer} large className="min-h-[18rem]" />
        <div className="flex flex-col justify-between bg-brand-cream px-6 py-7 md:px-8">
          <div>
            <OfferBadges offer={offer} className="mb-3" />
            <p className="text-sm text-brand-teal">
              <span className="whitespace-nowrap">{categoryName}</span>
              {" · "}
              <span className="whitespace-nowrap">{brand}</span>
            </p>
            <h3 className="mt-3 font-serif text-2xl leading-snug text-brand-deep transition-colors group-hover:text-brand-teal md:text-3xl">
              {localized.title}
            </h3>
            <p className="mt-4 text-base leading-7 text-brand-deep/70">
              {localized.summary}
            </p>
          </div>
          <div className="mt-8 flex items-end justify-between gap-4 border-t border-brand-deep/10 pt-4 text-base text-brand-deep/65">
            <span>{period}</span>
            {remaining !== null ? (
              <span className="text-brand-coral">
                {tReplace(t.remainingDays, { n: remaining })}
              </span>
            ) : (
              <span>{t.accordingToOfficial}</span>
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
        className="group grid grid-cols-[7.5rem_1fr] gap-4 border-b border-brand-deep/10 py-5 md:grid-cols-[10rem_1fr] md:gap-6"
      >
        <OfferVisual offer={offer} className="min-h-[7.5rem]" />
        <div className="flex flex-col justify-center">
          <OfferBadges offer={offer} className="mb-2" />
          <p className="whitespace-nowrap text-sm text-brand-teal">{brand}</p>
          <h3 className="mt-1 font-serif text-xl leading-snug text-brand-deep group-hover:text-brand-teal">
            {localized.title}
          </h3>
          <p className="mt-2 line-clamp-2 text-base leading-6 text-brand-deep/65">
            {localized.summary}
          </p>
          <p className="mt-3 text-sm text-brand-deep/50">
            {localized.discountLabel} · {period}
          </p>
        </div>
      </Link>
    );
  }

  if (variant === "magazine") {
    return (
      <Link href={`/offers/${offer.slug}`} className="group flex h-full flex-col">
        <OfferVisual offer={offer} className="aspect-[4/5] min-h-[16rem]" />
        <div className="mt-4 space-y-2">
          <OfferBadges offer={offer} />
          <p className="text-sm text-brand-apricot">
            <span className="whitespace-nowrap">{categoryName}</span>
            {" · "}
            <span className="whitespace-nowrap">{brand}</span>
          </p>
          <h3 className="font-serif text-xl leading-snug text-brand-deep group-hover:text-brand-teal md:text-2xl">
            {localized.title}
          </h3>
          <p className="text-base leading-7 text-brand-deep/65">
            {localized.summary}
          </p>
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={`/offers/${offer.slug}`}
      className={cn("group block border-t border-brand-deep/15 pt-4")}
    >
      <OfferBadges offer={offer} className="mb-2" />
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="whitespace-nowrap text-sm text-brand-teal">{brand}</p>
          <h3 className="mt-1 font-serif text-lg leading-snug text-brand-deep group-hover:text-brand-teal">
            {localized.title}
          </h3>
        </div>
        <span className="max-w-[9rem] shrink-0 bg-brand-butter/70 px-2 py-1 text-center text-sm leading-snug text-brand-deep">
          {localized.discountLabel}
        </span>
      </div>
      <p className="mt-2 line-clamp-2 text-base leading-6 text-brand-deep/65">
        {localized.summary}
      </p>
      {offer.endsAt ? (
        <p className="mt-2 text-sm text-brand-deep/45">
          {locale === "en" ? "Until" : "至"} {formatDate(offer.endsAt)}
        </p>
      ) : (
        <p className="mt-2 text-sm text-brand-deep/45">{t.periodByOfficial}</p>
      )}
    </Link>
  );
}
