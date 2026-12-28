"use client";

import Link from "next/link";
import { MerchantLocation } from "@/components/merchants/MerchantLocation";
import { OfferBadges } from "@/components/offers/OfferBadges";
import { OfferCta } from "@/components/offers/OfferCta";
import { OfferStudentTools } from "@/components/offers/OfferStudentTools";
import { OfferVisual } from "@/components/offers/OfferVisual";
import { ContentPhoto } from "@/components/ui/ContentPhoto";
import { getCategory } from "@/data/mock";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { localizeCategoryName, localizeOffer } from "@/lib/i18n/localize";
import { presentText } from "@/lib/i18n/to-english";
import { dealTypeOf } from "@/lib/offers/deal-type";
import { formatOfferPeriod, sourceLabel } from "@/lib/offers/labels";
import type { Offer } from "@/lib/types";
import { claimProgress, formatDate } from "@/lib/utils";

export function OfferDetailView({
  offer,
  saved = false,
  signedIn = false,
  existingCode = "",
  couponUsed = false,
  studentStatus = "unverified",
  canClaim = false,
  studentRole = "",
  awaitingSync = false,
  schools = [],
  schoolEligible = true,
  location = null,
}: {
  location?: { name: string; address: string; city: string } | null;
  offer: Offer;
  schools?: { id: string; nameZh: string; nameEn: string }[];
  schoolEligible?: boolean;
  saved?: boolean;
  signedIn?: boolean;
  existingCode?: string;
  couponUsed?: boolean;
  studentStatus?: "unverified" | "pending" | "verified" | "rejected";
  canClaim?: boolean;
  studentRole?: string;
  awaitingSync?: boolean;
}) {
  const { locale, t } = useLocale();
  const localized = localizeOffer(offer, locale);
  const category = getCategory(offer.categoryId);
  const categoryName = category
    ? localizeCategoryName(category, locale)
    : presentText(locale, offer.categoryNameZh);
  const brand = localized.brand || t.partnerMerchant;
  const curated = offer.sourceType === "admin_curated";
  const en = locale === "en";
  const dealType = dealTypeOf(offer.sourceType, offer.dealType);
  const schoolNames = schools.map((s) => presentText(locale, s.nameZh, s.nameEn)).join(en ? ", " : "、");
  const audience = curated
    ? [localized.region, schoolNames || t.byOfficialEligibility].filter(Boolean).join(" · ")
    : schoolNames || (en ? "All verified university students" : "所有已驗證的大學生");
  const sourceNote =
    dealType === "campus_partnership"
      ? en
        ? `Confirmed by the partner school${offer.partnershipUnit ? ` · ${presentText(locale, offer.partnershipUnit)}` : ""}`
        : `已由合作學校確認${offer.partnershipUnit ? ` · 合作單位：${offer.partnershipUnit}` : ""}`
      : dealType === "merchant_deal"
        ? en
          ? "Provided independently by the merchant and reviewed by the platform. Listing a school does not mean an official school partnership."
          : "由商家自主提供、經平台審核。列出適用學校不代表取得該校的正式合作認證。"
        : "";
  const progress =
    curated || offer.claimLimit <= 0
      ? null
      : claimProgress(offer.claimedCount, offer.claimLimit);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:px-6 md:py-14">
      <div className="mb-6 text-base text-brand-muted">
        <Link href="/offers" className="font-semibold text-brand-teal hover:underline">
          {t.exploreOffers}
        </Link>
        <span className="mx-2">/</span>
        <span>{localized.title}</span>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <OfferVisual offer={offer} large shape="organic-blob" className="aspect-[5/4] min-h-[18rem]" />
          <div className="space-y-6 pt-6">
            <div>
              <OfferBadges offer={offer} className="mb-3" />
              <p className="text-sm font-semibold tracking-[0.12em] text-brand-teal">
                {categoryName} · {brand}
              </p>
              <h1 className="magazine-title mt-3 text-3xl md:text-4xl">
                {localized.title}
              </h1>
              <span className="magazine-underline" />
              <p className="mt-4 text-lg leading-8 text-brand-muted">
                {localized.description}
              </p>
            </div>

            <dl className="divide-y divide-brand-deep/8">
              <div className="py-4">
                <dt className="text-sm font-semibold text-brand-teal">{t.eligibility}</dt>
                <dd className="mt-1 text-brand-ink">{localized.eligibility}</dd>
              </div>
              <div className="py-4">
                <dt className="text-sm font-semibold text-brand-coral">{t.howToRedeem}</dt>
                <dd className="mt-1 text-brand-ink">{localized.howToUse}</dd>
              </div>
              <div className="py-4">
                <dt className="text-sm font-semibold text-brand-teal">{t.regionSchools}</dt>
                <dd className="mt-1 text-brand-ink">
                  {audience}
                </dd>
              </div>
              <div className="py-4">
                <dt className="text-sm font-semibold text-brand-deep">{t.offerPeriod}</dt>
                <dd className="mt-1 text-brand-ink">
                  {formatOfferPeriod(offer.startsAt, offer.endsAt, locale)}
                </dd>
              </div>
              <div className="py-4">
                <dt className="text-sm font-semibold text-brand-teal">{t.offerSource}</dt>
                <dd className="mt-1 text-brand-ink">
                  {sourceLabel(offer.sourceType, locale, offer.dealType)}
                  {sourceNote ? <span className="mt-1 block text-sm text-brand-muted">{sourceNote}</span> : null}
                </dd>
              </div>
              <div className="py-4">
                <dt className="text-sm font-semibold text-brand-teal">{t.lastVerified}</dt>
                <dd className="mt-1 text-brand-ink">
                  {offer.lastVerifiedAt
                    ? formatDate(offer.lastVerifiedAt, locale)
                    : curated
                      ? t.pendingVerify
                      : "—"}
                </dd>
              </div>
            </dl>

            {localized.terms.length ? (
              <div className="border-l-2 border-brand-coral bg-brand-peach/25 p-4">
                <h2 className="font-serif text-xl text-brand-deep">{t.notes}</h2>
                <ul className="mt-3 space-y-2 text-base leading-7 text-brand-ink">
                  {localized.terms.map((term) => (
                    <li key={term}>— {term}</li>
                  ))}
                </ul>
              </div>
            ) : null}
            {location ? <MerchantLocation {...location} className="pt-4" /> : null}
            <OfferStudentTools
              offerId={offer.id}
              initialSaved={saved}
              contribution={offer.contributionOrigin}
            />
          </div>
        </div>

        <aside className="h-fit md:sticky md:top-24">
          <div className="rounded-[2rem] bg-brand-butter/35 px-6 py-5 text-brand-deep">
            <p className="flex items-center gap-2 text-sm font-medium">
              <ContentPhoto src={offer.brandPhotoUrl ?? ""} alt="" className="h-8 w-8 rounded-full" sizes="32px" />
              {brand}
            </p>
            <p className="mt-1 font-wenkai text-3xl">
              {localized.discountLabel}
            </p>
          </div>
          <div className="pt-6">
          <div className="text-brand-ink">
            <OfferCta
              offer={offer}
              signedIn={signedIn}
              existingCode={existingCode}
              couponUsed={couponUsed}
              studentStatus={studentStatus}
              canClaim={canClaim}
              studentRole={studentRole}
              awaitingSync={awaitingSync}
              schoolEligible={schoolEligible}
            />
          </div>

          {!curated && progress !== null ? (
            <div className="mt-6">
              <div className="mb-2 flex justify-between text-sm text-brand-muted">
                <span>
                  {offer.claimedCount} / {offer.claimLimit}
                </span>
                <span>{progress}%</span>
              </div>
              <div className="h-2 bg-brand-mint/40">
                <div
                  className="h-full bg-brand-sage"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          ) : null}

          {curated ? (
            <p className="mt-6 text-sm leading-5 text-brand-muted">
              {t.curatedNoStock}
            </p>
          ) : offer.merchantSlug ? (
            <Link
              href={`/merchants/${offer.merchantSlug}`}
              className="mt-8 block border-t border-brand-deep/10 pt-5 text-base text-brand-teal hover:text-brand-deep"
            >
              {t.viewMerchant}: {brand} →
            </Link>
          ) : null}
          </div>
        </aside>
      </div>
    </div>
  );
}
