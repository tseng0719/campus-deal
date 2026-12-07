"use client";

import Image from "next/image";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { localizeOffer } from "@/lib/i18n/localize";
import { illustrationForOffer } from "@/lib/illustrations";
import type { Offer } from "@/lib/types";
import { cn } from "@/lib/utils";

const tones: Record<Offer["coverTone"], string> = {
  cream: "bg-[#F3EFE2]",
  mint: "bg-[#D9E8E4]",
  peach: "bg-[#F4DED2]",
  butter: "bg-[#F7E9B8]",
  teal: "bg-[#C9DED9]",
  coral: "bg-[#F6D7CE]",
};

type OfferVisualProps = {
  offer: Offer;
  className?: string;
  large?: boolean;
};

export function OfferVisual({ offer, className, large }: OfferVisualProps) {
  const { locale } = useLocale();
  const localized = localizeOffer(offer, locale);
  const imageSrc = illustrationForOffer(offer);

  return (
    <div
      className={cn(
        "relative overflow-hidden",
        tones[offer.coverTone] ?? tones.cream,
        className,
      )}
    >
      <Image
        src={imageSrc}
        alt={localized.title}
        fill
        className="object-cover object-center"
        sizes="(max-width: 768px) 100vw, 50vw"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-brand-cream/95 via-brand-cream/35 to-transparent" />

      <div
        className={cn(
          "relative flex h-full min-h-[10rem] flex-col justify-between p-5",
          large && "min-h-[16rem] p-7 md:min-h-[20rem]",
        )}
      >
        <p className="font-serif text-sm tracking-[0.16em] text-brand-deep/70">
          {offer.sourceType === "admin_curated" ? "OFFICIAL INFO" : "PARTNER DEAL"}
        </p>
        <div>
          <p
            className={cn(
              "font-serif text-brand-deep drop-shadow-[0_1px_0_rgba(250,248,239,0.8)]",
              large ? "text-3xl md:text-4xl" : "text-2xl",
            )}
          >
            {localized.discountLabel}
          </p>
          <p className="mt-2 max-w-[16rem] text-base leading-relaxed text-brand-deep/80">
            {localized.brand || localized.title}
          </p>
        </div>
      </div>
    </div>
  );
}
