"use client";

import Link from "next/link";
import { OfferBadges } from "@/components/offers/OfferBadges";
import { OfferCta } from "@/components/offers/OfferCta";
import { OfferStudentTools } from "@/components/offers/OfferStudentTools";
import { OfferVisual } from "@/components/offers/OfferVisual";
import { getCategory, getMerchant, universities } from "@/data/mock";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { localizeCategoryName, localizeMerchant, localizeOffer } from "@/lib/i18n/localize";
import { formatOfferPeriod } from "@/lib/offers/labels";
import type { Offer } from "@/lib/types";
import { claimProgress, formatDate } from "@/lib/utils";

export function OfferDetailView({ offer, saved = false }: { offer: Offer; saved?: boolean }) {
  const { locale, t } = useLocale();
  const localized = localizeOffer(offer, locale);
  const merchant = offer.merchantId ? getMerchant(offer.merchantId) : null;
  const category = getCategory(offer.categoryId);
  const categoryName = category
    ? localizeCategoryName(category, locale)
    : offer.categoryNameZh;
  const brand = localized.brand || t.partnerMerchant;
  const schools = universities.filter((u) =>
    offer.universityIds.includes(u.id),
  );
  const curated = offer.sourceType === "admin_curated";
  const progress =
    curated || offer.claimLimit <= 0
      ? null
      : claimProgress(offer.claimedCount, offer.claimLimit);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:px-6 md:py-16">
      <div className="mb-6 text-base text-brand-deep/55">
        <Link href="/offers" className="hover:text-brand-teal">
          {t.exploreOffers}
        </Link>
        <span className="mx-2">/</span>
        <span>{localized.title}</span>
      </div>

      <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <OfferVisual offer={offer} large className="min-h-[22rem]" />
          <div className="mt-8 space-y-6">
            <div>
              <OfferBadges offer={offer} className="mb-3" />
              <p className="text-sm tracking-[0.16em] text-brand-teal">
                {categoryName} · {brand}
              </p>
              <h1 className="mt-3 font-serif text-3xl text-brand-deep md:text-4xl">
                {localized.title}
              </h1>
              <p className="mt-4 text-lg leading-8 text-brand-deep/75">
                {localized.description}
              </p>
            </div>

            <dl className="grid gap-4 border-y border-brand-deep/10 py-6 text-base md:grid-cols-2">
              <div>
                <dt className="text-brand-deep/50">{t.eligibility}</dt>
                <dd className="mt-1 text-brand-deep/80">{localized.eligibility}</dd>
              </div>
              <div>
                <dt className="text-brand-deep/50">{t.howToRedeem}</dt>
                <dd className="mt-1 text-brand-deep/80">{localized.howToUse}</dd>
              </div>
              <div>
                <dt className="text-brand-deep/50">{t.regionSchools}</dt>
                <dd className="mt-1 text-brand-deep/80">
                  {localized.region}
                  {schools.length
                    ? ` · ${schools
                        .map((s) => (locale === "en" ? s.nameEn : s.nameZh))
                        .join(locale === "en" ? ", " : "、")}`
                    : curated
                      ? ` · ${t.byOfficialEligibility}`
                      : ""}
                </dd>
              </div>
              <div>
                <dt className="text-brand-deep/50">{t.offerPeriod}</dt>
                <dd className="mt-1 text-brand-deep/80">
                  {formatOfferPeriod(offer.startsAt, offer.endsAt, locale)}
                </dd>
              </div>
              <div>
                <dt className="text-brand-deep/50">{t.offerSource}</dt>
                <dd className="mt-1 text-brand-deep/80">
                  {curated ? t.sourceOfficial : t.sourcePartner}
                </dd>
              </div>
              <div>
                <dt className="text-brand-deep/50">{t.lastVerified}</dt>
                <dd className="mt-1 text-brand-deep/80">
                  {offer.lastVerifiedAt
                    ? formatDate(offer.lastVerifiedAt)
                    : curated
                      ? t.pendingVerify
                      : "—"}
                </dd>
              </div>
            </dl>

            {localized.terms.length ? (
              <div>
                <h2 className="font-serif text-xl text-brand-deep">{t.notes}</h2>
                <ul className="mt-4 space-y-2 text-base leading-7 text-brand-deep/70">
                  {localized.terms.map((term) => (
                    <li key={term}>— {term}</li>
                  ))}
                </ul>
              </div>
            ) : null}
            <OfferStudentTools
              offerId={offer.id}
              initialSaved={saved}
              contribution={offer.contributionOrigin}
            />
          </div>
        </div>

        <aside className="h-fit border border-brand-deep/10 bg-[#F3EFE3] p-6 md:sticky md:top-24 md:p-8">
          <p className="text-base text-brand-deep/60">{brand}</p>
          <p className="mt-1 font-serif text-3xl text-brand-deep">
            {localized.discountLabel}
          </p>

          <div className="mt-6">
            <OfferCta offer={offer} />
          </div>

          {!curated && progress !== null ? (
            <div className="mt-6">
              <div className="mb-2 flex justify-between text-sm text-brand-deep/60">
                <span>
                  {offer.claimedCount} / {offer.claimLimit}
                </span>
                <span>{progress}%</span>
              </div>
              <div className="h-1.5 bg-brand-deep/10">
                <div
                  className="h-full bg-brand-apricot"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          ) : null}

          {curated ? (
            <p className="mt-6 text-sm leading-5 text-brand-deep/55">
              {t.curatedNoStock}
            </p>
          ) : merchant ? (
            <Link
              href={`/merchants/${merchant.slug}`}
              className="mt-8 block border-t border-brand-deep/10 pt-5 text-base text-brand-deep hover:text-brand-teal"
            >
              {t.viewMerchant}: {localizeMerchant(merchant, locale).name} →
            </Link>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
