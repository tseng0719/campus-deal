"use client";

import Image from "next/image";
import Link from "next/link";
import { OfferCard } from "@/components/offers/OfferCard";
import { OfferVisual } from "@/components/offers/OfferVisual";
import { Button } from "@/components/ui/Button";
import { ContentPhoto } from "@/components/ui/ContentPhoto";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getMerchant } from "@/data/mock";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { localizeMerchant, localizeOffer, localizePlace, merchantInitials } from "@/lib/i18n/localize";
import { presentText } from "@/lib/i18n/to-english";
import type { Merchant, Offer, University } from "@/lib/types";

export function PopularOffers({ offers }: { offers: Offer[] }) {
  const { locale, t } = useLocale();
  if (!offers.length) return null;
  const [lead, ...rest] = offers;

  return (
    <section className="relative mx-auto max-w-6xl px-4 py-8 md:px-6 md:py-12">
      <div className="pointer-events-none absolute -left-2 bottom-8 hidden h-24 w-24 opacity-80 md:block">
        <Image
          src="/campus-deal-assets/decor/flowers.png"
          alt=""
          fill
          className="object-contain"
          sizes="96px"
        />
      </div>
      <div className="mb-8">
        <h2 className="magazine-title text-3xl">{t.popularThisWeek}</h2>
        <span className="magazine-underline" />
      </div>
      <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
        <Link
          href={`/offers/${lead.slug}`}
          className="group grid items-center gap-6 sm:grid-cols-[minmax(0,15rem)_1fr]"
        >
          <OfferVisual
            offer={lead}
            large
            shape="organic-arch"
            className="aspect-[16/10] w-full sm:aspect-[4/5]"
          />
          <div>
            <p className="text-sm text-brand-teal">
              {localizeOffer(lead, locale).brand || t.partnerMerchant}
            </p>
            <h3 className="mt-2 font-wenkai text-3xl leading-snug text-brand-deep group-hover:text-brand-teal md:text-4xl">
              {localizeOffer(lead, locale).title}
            </h3>
            <p className="mt-3 text-base leading-7 text-brand-muted">
              {localizeOffer(lead, locale).summary}
            </p>
            <span className="mt-5 inline-flex rounded-full bg-brand-butter/80 px-4 py-1.5 text-sm text-brand-deep">
              {localizeOffer(lead, locale).discountLabel}
            </span>
          </div>
        </Link>
        <div className="space-y-6">
          {rest.slice(0, 2).map((offer) => {
            const localized = localizeOffer(offer, locale);
            const brand =
              localized.brand ||
              presentText(locale, offer.merchantId ? getMerchant(offer.merchantId)?.nameZh : undefined) ||
              t.partnerMerchant;
            return (
              <Link
                key={offer.id}
                href={`/offers/${offer.slug}`}
                className="group grid grid-cols-[6.8rem_1fr_auto] items-center gap-4 border-b border-brand-deep/8 pb-5"
              >
                <OfferVisual offer={offer} shape="rounded-full" className="aspect-square" />
                <div className="min-w-0">
                  <h3 className="font-wenkai text-2xl leading-snug text-brand-deep group-hover:text-brand-teal">
                    {localized.title}
                  </h3>
                  <p className="mt-1 text-sm text-brand-muted">{brand}</p>
                </div>
                <span className="hidden rounded-full bg-brand-sage/30 px-3 py-1.5 text-sm text-brand-deep sm:inline-flex">
                  {localized.discountLabel}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function NewestOffers({ offers }: { offers: Offer[] }) {
  const { t } = useLocale();
  if (!offers.length) return null;

  return (
    <section className="bg-brand-cream">
      <div className="mx-auto max-w-6xl px-4 py-12 md:px-6 md:py-16">
        <SectionHeading
          title={t.newestOffers}
          description={t.newestDesc}
          href="/offers"
          linkLabel={t.exploreOffers}
        />
        <div>
          {offers.map((offer) => (
            <OfferCard key={offer.id} offer={offer} layout="horizontal" />
          ))}
        </div>
      </div>
    </section>
  );
}

export function CampusLifePreview({
  universities,
}: {
  universities: University[];
}) {
  const { locale, t } = useLocale();
  const open = universities.filter((u) => u.exploreOpen);
  const featured = [
    ...open,
    ...universities.filter((u) => !u.exploreOpen),
  ]
    .filter((u, i, arr) => arr.findIndex((x) => x.id === u.id) === i)
    .slice(0, 4);

  return (
    <section className="relative overflow-hidden bg-brand-cream">
      <div className="pointer-events-none absolute right-2 top-20 hidden h-20 w-20 opacity-70 md:block">
        <Image
          src="/campus-deal-assets/decor/tree.png"
          alt=""
          fill
          className="object-contain"
          sizes="96px"
        />
      </div>
      <div className="mx-auto max-w-6xl px-4 py-12 md:px-6 md:py-16">
        <SectionHeading
          title={t.campusLife}
          description={t.campusLifeDesc}
          href="/campus-life"
          linkLabel={t.viewAll}
        />
        <div className="grid gap-8 sm:grid-cols-2">
          {featured.map((university) => {
            const openCampus = Boolean(university.exploreOpen);
            const card = (
              <>
                <p className="text-sm text-brand-teal">
                  {localizePlace(university.region || university.city, locale)}
                </p>
                <h3 className="mt-1 font-wenkai text-2xl leading-snug text-brand-deep">
                  {presentText(locale, university.nameZh, university.nameEn)}
                </h3>
                <p className="mt-2 text-sm text-brand-muted">
                  {openCampus
                    ? locale === "en"
                      ? presentText(locale, university.areaLabelZh, university.areaLabelEn) || t.campusHubExplore
                      : university.areaLabelZh || t.campusHubExplore
                    : locale === "en"
                      ? "Not open yet"
                      : "尚未開放優惠"}
                </p>
              </>
            );
            return openCampus ? (
              <Link
                key={university.id}
                href={`/campus-life/${university.slug}`}
                className="border-b border-brand-deep/8 pb-4 hover:text-brand-teal"
              >
                {card}
              </Link>
            ) : (
              <div key={university.id} className="border-b border-brand-deep/8 pb-4 opacity-70">
                {card}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function FeaturedMerchants({ merchants }: { merchants: Merchant[] }) {
  const { locale, t } = useLocale();

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 md:px-6 md:py-16">
      <SectionHeading
        title={t.featuredMerchants}
        description={t.featuredMerchantsDesc}
        href="/merchants"
        linkLabel={t.viewAll}
      />
      {merchants.length ? (
        <div className="space-y-8">
          {merchants.slice(0, 6).map((merchant) => (
            <Link
              key={merchant.id}
              href={`/merchants/${merchant.slug}`}
              className="group flex items-start gap-4 border-b border-brand-deep/8 pb-6"
            >
              {merchant.coverImage ? (
                <ContentPhoto src={merchant.coverImage} alt="" className="h-14 w-14 rounded-full" sizes="56px" />
              ) : (
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-brand-sage/30 font-serif text-lg text-brand-deep">
                  {merchantInitials(merchant, locale)}
                </div>
              )}
              <div>
                <h3 className="font-wenkai text-2xl text-brand-deep group-hover:text-brand-teal">
                  {localizeMerchant(merchant, locale).name}
                </h3>
                <p className="text-sm text-brand-muted">{localizePlace(merchant.city, locale)}</p>
                <p className="mt-2 text-base leading-7 text-brand-muted">
                  {localizeMerchant(merchant, locale).short}
                </p>
                <p className="mt-2 text-sm text-brand-coral">
                  {merchant.offerCount} {t.activeOffers}
                </p>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="grid items-center gap-8 md:grid-cols-[0.9fr_1.1fr]">
          <div className="relative mx-auto aspect-square w-full max-w-xs overflow-hidden organic-blob bg-brand-butter/20">
            <Image
              src="/campus-deal-assets/cards/coffee.png"
              alt=""
              fill
              className="object-cover"
              sizes="320px"
            />
          </div>
          <div>
            <h3 className="font-wenkai text-2xl text-brand-deep">
              {t.merchantEmptyTitle}
            </h3>
            <p className="mt-3 max-w-lg text-base leading-7 text-brand-muted">
              {t.merchantEmptyDesc}
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Button href="/register/merchant">{t.applyMerchant}</Button>
              <Button href="/about" variant="secondary">
                {t.learnPlatform}
              </Button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export function HowToUse() {
  const { t } = useLocale();
  const steps = [
    { n: "01", title: t.stepExplore, text: t.stepExploreDesc },
    { n: "02", title: t.stepVerify, text: t.stepVerifyDesc },
    { n: "03", title: t.stepRedeem, text: t.stepRedeemDesc },
  ];

  return (
    <section className="relative bg-brand-cream">
      <div className="pointer-events-none absolute right-8 top-10 hidden h-16 w-16 opacity-80 md:block">
        <Image
          src="/campus-deal-assets/decor/bicycle.png"
          alt=""
          fill
          className="object-contain"
          sizes="64px"
        />
      </div>
      <div className="mx-auto max-w-6xl px-4 py-12 md:px-6 md:py-16">
        <SectionHeading
          title={t.howToUse}
          description={t.howToUseDesc}
        />
        <div className="grid gap-10 md:grid-cols-3">
          {steps.map((step) => (
            <div key={step.n}>
              <p className="font-display text-3xl text-brand-coral">{step.n}</p>
              <h3 className="mt-3 font-wenkai text-2xl text-brand-deep">
                {step.title}
              </h3>
              <p className="mt-3 text-base leading-7 text-brand-muted">
                {step.text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function MerchantInvite() {
  const { t } = useLocale();

  return (
    <section className="relative mx-auto max-w-6xl px-4 py-12 md:px-6 md:py-20">
      <div className="pointer-events-none absolute right-6 bottom-8 hidden h-24 w-24 opacity-80 md:block">
        <Image
          src="/campus-deal-assets/decor/tuxedo-cat.png"
          alt=""
          fill
          className="object-contain"
          sizes="96px"
        />
      </div>
      <div className="grid items-start gap-10 md:grid-cols-[1.2fr_0.8fr]">
        <div>
          <h2 className="magazine-title text-3xl md:text-4xl">
            {t.merchantInviteTitle}
          </h2>
          <span className="magazine-underline" />
          <p className="mt-4 max-w-xl text-base leading-7 text-brand-muted md:text-lg">
            {t.merchantInviteBody}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button href="/register/merchant">{t.applyMerchant}</Button>
            <Button href="/about" variant="secondary">
              {t.learnPlatform}
            </Button>
          </div>
        </div>
        <ul className="space-y-3 text-base leading-7 text-brand-deep">
          <li>{t.merchantBullet1}</li>
          <li>{t.merchantBullet2}</li>
          <li>{t.merchantBullet3}</li>
          <li>{t.merchantBullet4}</li>
        </ul>
      </div>
    </section>
  );
}
