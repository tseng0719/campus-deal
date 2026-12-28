"use client";

import { useLocale } from "@/lib/i18n/LocaleProvider";
import { redemptionLabel, sourceLabel } from "@/lib/offers/labels";
import type { Offer } from "@/lib/types";
import { cn } from "@/lib/utils";

export function OfferBadges({
  offer,
  className,
}: {
  offer: Offer;
  className?: string;
}) {
  const { locale } = useLocale();
  const curated = offer.sourceType === "admin_curated";
  return (
    <div className={cn("flex flex-wrap gap-1.5", className)}>
      <span
        className={cn(
          "page-chip",
          curated
            ? "bg-brand-mint/40 text-brand-deep"
            : offer.dealType === "campus_partnership"
              ? "bg-brand-peach/60 text-brand-deep"
              : "bg-brand-butter/50 text-brand-deep",
        )}
      >
        {sourceLabel(offer.sourceType, locale, offer.dealType)}
      </span>
      <span className="page-chip bg-brand-sage/20 text-brand-deep">
        {redemptionLabel(offer.redemptionType, locale)}
      </span>
    </div>
  );
}
