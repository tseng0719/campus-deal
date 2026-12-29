"use client";

import { mapEmbedSrc, type MapTarget } from "@/lib/campus-explore-utils";
import { useLocale } from "@/lib/i18n/LocaleProvider";

/** Embedded map (keyless Google Maps embed). Used on student deal pages and admin preview. */
export function CampusMap({
  target,
  title,
  className = "h-[320px]",
}: {
  target: MapTarget;
  title: string;
  className?: string;
}) {
  const { locale } = useLocale();
  const src = mapEmbedSrc(target, locale);
  return (
    <iframe
      key={src}
      src={src}
      title={title}
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
      allowFullScreen
      className={`w-full border border-[var(--journal-line,rgba(25,75,72,0.2))] bg-[#efe9dc] ${className}`}
    />
  );
}
