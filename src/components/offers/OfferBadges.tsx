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
    <div className={cn("flex flex-wrap gap-2", className)}>
      <span
        className={cn(
          "px-2 py-0.5 text-sm tracking-wide",
          curated
            ? "bg-brand-mint/70 text-brand-deep"
            : "bg-brand-butter/70 text-brand-deep",
        )}
      >
        {sourceLabel(offer.sourceType, locale)}
      </span>
      <span className="border border-brand-deep/15 px-2 py-0.5 text-sm text-brand-deep/70">
        {redemptionLabel(offer.redemptionType, locale)}
      </span>
    </div>
  );
}
