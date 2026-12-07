"use client";

import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { localizeMerchant, localizePlace } from "@/lib/i18n/localize";
import { illustrationForCategorySlug } from "@/lib/illustrations";
import type { Merchant } from "@/lib/types";

export function MerchantsIndex({ merchants }: { merchants: Merchant[] }) {
  const { locale, t } = useLocale();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:px-6 md:py-16">
      <SectionHeading
        eyebrow="MERCHANTS"
        title={t.merchantsTitle}
        description={t.merchantsDesc}
      />

      {merchants.length ? (
        <div className="grid gap-8 md:grid-cols-2">
          {merchants.map((merchant, index) => {
            const m = localizeMerchant(merchant, locale);
            return (
              <Link
                key={merchant.id}
                href={`/merchants/${merchant.slug}`}
                className={`group border border-brand-deep/10 p-6 transition-colors hover:border-brand-deep/30 md:p-8 ${
                  index % 3 === 0 ? "bg-[#F3EFE3]" : "bg-brand-cream"
                }`}
              >
                <div className="flex items-start gap-4">
                  <div
                    className="flex h-14 w-14 shrink-0 items-center justify-center font-serif text-xl text-brand-cream"
                    style={{ backgroundColor: merchant.accent }}
                  >
                    {merchant.logoInitials}
                  </div>
                  <div>
                    <p className="text-sm text-brand-teal">
                      {localizePlace(merchant.city, locale)}
                    </p>
                    <h2 className="mt-1 font-serif text-2xl text-brand-deep group-hover:text-brand-teal">
                      {m.name}
                    </h2>
                    <p className="mt-3 text-base leading-7 text-brand-deep/70">
                      {m.short}
                    </p>
                    <p className="mt-4 text-sm text-brand-apricot">
                      {merchant.offerCount} {t.activeOffers}
                    </p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="grid gap-8 border border-brand-deep/10 bg-[#F7F3E8] p-8 md:grid-cols-[1.05fr_0.95fr] md:p-10">
          <div>
            <div className="relative mb-6 aspect-[16/10] w-full overflow-hidden bg-brand-mint/35">
              <Image
                src={illustrationForCategorySlug("food")}
                alt=""
                fill
                className="object-cover"
                sizes="520px"
              />
            </div>
            <h2 className="font-serif text-3xl text-brand-deep">{t.merchantEmptyTitle}</h2>
            <p className="mt-4 max-w-xl text-base leading-7 text-brand-deep/70 md:text-lg">
              {t.merchantEmptyDesc}
            </p>
          </div>
          <div className="flex flex-col justify-center gap-4">
            <Button href="/register/merchant">{t.applyMerchant} →</Button>
            <Button href="/offers?source=admin_curated" variant="secondary">
              {t.sourceOfficial}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
