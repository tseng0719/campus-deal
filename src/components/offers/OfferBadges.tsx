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
          "whitespace-nowrap px-2 py-0.5 text-xs sm:text-sm",
          curated
            ? "bg-brand-mint/70 text-brand-deep"
            : "bg-brand-butter/70 text-brand-deep",
        )}
      >
        {sourceLabel(offer.sourceType, locale)}
      </span>
      <span className="whitespace-nowrap border border-brand-deep/15 px-2 py-0.5 text-xs text-brand-deep/70 sm:text-sm">
        {redemptionLabel(offer.redemptionType, locale)}
      </span>
    </div>
  );
}
