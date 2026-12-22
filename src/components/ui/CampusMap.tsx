"use client";

import { mapEmbedSrc, type MapTarget } from "@/lib/campus-explore-utils";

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
  return (
    <iframe
      key={mapEmbedSrc(target)}
      src={mapEmbedSrc(target)}
      title={title}
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
      allowFullScreen
      className={`w-full border border-[var(--journal-line,rgba(25,75,72,0.2))] bg-[#efe9dc] ${className}`}
    />
  );
}
