"use client";

import Image from "next/image";
import { isRemoteImage } from "@/lib/content-photo-url";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { localizeOffer } from "@/lib/i18n/localize";
import { illustrationForOffer, isGraphicCover } from "@/lib/illustrations";
import type { Offer } from "@/lib/types";
import { cn } from "@/lib/utils";

const tones: Record<Offer["coverTone"], string> = {
  cream: "bg-[#f3eee3]",
  mint: "bg-[#d7e6e8]",
  peach: "bg-[#ead8d0]",
  butter: "bg-[#efe4c4]",
  teal: "bg-[#d5ddd4]",
  coral: "bg-[#e4cfc7]",
};

const shapes = ["organic-blob", "rounded-full", "organic-arch", "organic-pebble"] as const;

type OfferVisualProps = {
  offer: Offer;
  className?: string;
  large?: boolean;
  shape?: (typeof shapes)[number];
  plain?: boolean;
};

export function OfferVisual({
  offer,
  className,
  large,
  shape,
  plain,
}: OfferVisualProps) {
  const { locale } = useLocale();
  const localized = localizeOffer(offer, locale);
  const imageSrc = illustrationForOffer(offer);
  const contained = isGraphicCover(imageSrc);
  const crop = shape ?? shapes[Math.abs(offer.id.length + offer.slug.length) % shapes.length];
  const objectPosition = imageSrc.includes("pearl-milk-tea")
    ? "object-[center_82%]"
    : "object-center";

  return (
    <div
      className={cn(
        "relative overflow-hidden",
        tones[offer.coverTone] ?? tones.cream,
        crop,
        className,
      )}
    >
      <Image
        src={imageSrc}
        unoptimized={isRemoteImage(imageSrc)}
        alt={localized.title}
        fill
        preload={Boolean(large)}
        className={
          contained
            ? "object-contain p-5 object-center"
            : `object-cover ${objectPosition}`
        }
        sizes="(max-width: 768px) 100vw, 50vw"
      />
      {plain ? null : (
        <span className="sr-only">
          {localized.discountLabel} {localized.brand || localized.title}
        </span>
      )}
    </div>
  );
}
