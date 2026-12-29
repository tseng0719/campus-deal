"use client";

import { ExternalLink } from "lucide-react";
import { CampusMap } from "@/components/ui/CampusMap";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { presentText } from "@/lib/i18n/to-english";
import { merchantMapsUrl, merchantMapTarget } from "@/lib/merchant-location";

export function MerchantLocation({
  name,
  address,
  city,
  className = "mt-10",
}: {
  name: string;
  address: string;
  city?: string;
  className?: string;
}) {
  const { locale } = useLocale();
  const en = locale === "en";
  const target = merchantMapTarget(address, city);
  if (!target) return null;
  const title = en ? "Store location" : "店家位置";

  return (
    <section className={className} aria-label={title}>
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="font-wenkai text-2xl tracking-wide text-brand-deep md:text-3xl">{title}</h2>
        <a
          href={merchantMapsUrl(target, locale)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-sm font-semibold text-brand-teal underline underline-offset-4"
        >
          {en ? "Open in Google Maps" : "在 Google 地圖開啟"}
          <ExternalLink className="h-3.5 w-3.5" aria-hidden />
        </a>
      </div>
      <p className="mt-2 text-base text-brand-muted">{presentText(locale, address)}</p>
      <div className="mt-4 overflow-hidden">
        <CampusMap target={target} title={`${title}: ${presentText(locale, name)}`} className="h-[280px] md:h-[360px]" />
      </div>
    </section>
  );
}
