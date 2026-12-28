"use client";

import Link from "next/link";
import { MerchantLocation } from "@/components/merchants/MerchantLocation";
import { OfferCard } from "@/components/offers/OfferCard";
import { ContentPhoto } from "@/components/ui/ContentPhoto";
import { getCategory } from "@/data/mock";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { localizeCategoryName, localizeMerchant, localizePlace, merchantInitials } from "@/lib/i18n/localize";
import { presentText } from "@/lib/i18n/to-english";
import type { Merchant, Offer } from "@/lib/types";

export function MerchantDetailView({
  merchant,
  offers,
}: {
  merchant: Merchant;
  offers: Offer[];
}) {
  const { locale, t } = useLocale();
  const category = getCategory(merchant.categoryId);
  const m = localizeMerchant(merchant, locale);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:px-6 md:py-16">
      <div className="mb-6 text-base text-brand-deep/55">
        <Link href="/merchants" className="hover:text-brand-teal">
          {t.merchantsTitle}
        </Link>
        <span className="mx-2">/</span>
        <span>{m.name}</span>
      </div>

      <div className="grid gap-8 border-b border-brand-deep/10 pb-10 md:grid-cols-[auto_1fr] md:items-end">
        {merchant.coverImage ? (
          <ContentPhoto src={merchant.coverImage} alt={m.name} className="aspect-[4/3] w-full md:w-72" sizes="288px" />
        ) : (
          <div
            className="flex h-24 w-24 items-center justify-center font-serif text-3xl text-brand-cream"
            style={{ backgroundColor: merchant.accent }}
          >
            {merchantInitials(merchant, locale)}
          </div>
        )}
        <div>
          <p className="text-sm tracking-[0.16em] text-brand-teal">
            {category ? localizeCategoryName(category, locale) : ""} ·{" "}
            {localizePlace(merchant.city, locale)}
          </p>
          <h1 className="mt-2 font-serif text-4xl text-brand-deep">{m.name}</h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-brand-deep/70 md:text-lg">
            {m.description}
          </p>
          <p className="mt-4 text-base text-brand-deep/60">{presentText(locale, merchant.address)}</p>
        </div>
      </div>

      <MerchantLocation name={m.name} address={merchant.address ?? ""} city={merchant.city} />

      <section className="pt-10">
        <h2 className="font-serif text-2xl text-brand-deep">{t.activeOffers}</h2>
        <div className="mt-6 space-y-4">
          {offers.map((offer) => (
            <OfferCard key={offer.id} offer={offer} layout="horizontal" />
          ))}
        </div>
      </section>
    </div>
  );
}
