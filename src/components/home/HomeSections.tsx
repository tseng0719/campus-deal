"use client";

import Image from "next/image";
import Link from "next/link";
import { OfferCard } from "@/components/offers/OfferCard";
import { Button } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { localizePlace } from "@/lib/i18n/localize";
import { illustrationForCategorySlug } from "@/lib/illustrations";
import type { Merchant, Offer, University } from "@/lib/types";

export function PopularOffers({ offers }: { offers: Offer[] }) {
  const { t } = useLocale();
  if (!offers.length) return null;

  return (
    <section className="mx-auto max-w-6xl px-4 py-16 md:px-6 md:py-20">
      <SectionHeading
        eyebrow="FEATURED"
        title={t.popularThisWeek}
        description={t.popularDesc}
        href="/offers"
        linkLabel={t.viewAll}
      />
      <div className="space-y-8">
        <OfferCard offer={offers[0]} layout="featured" />
        {offers.length > 1 ? (
          <div className="grid gap-8 md:grid-cols-2">
            {offers.slice(1, 3).map((offer) => (
              <OfferCard key={offer.id} offer={offer} layout="magazine" />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}

export function NewestOffers({ offers }: { offers: Offer[] }) {
  const { t } = useLocale();
  if (!offers.length) return null;

  return (
    <section className="bg-[#F3EFE3]">
      <div className="mx-auto max-w-6xl px-4 py-16 md:px-6 md:py-20">
        <SectionHeading
          eyebrow="JUST IN"
          title={t.newestOffers}
          description={t.newestDesc}
          href="/offers"
          linkLabel={t.exploreOffers}
        />
        <div className="grid gap-6 md:grid-cols-2">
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
    <section className="border-y-2 border-brand-deep/10 bg-brand-peach/35">
      <div className="mx-auto max-w-6xl px-4 py-16 md:px-6 md:py-20">
        <SectionHeading
          eyebrow="CAMPUS DEALS"
          title={t.campusLife}
          description={t.campusLifeDesc}
          href="/campus-life"
          linkLabel={t.viewAll}
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((university) => {
            const openCampus = Boolean(university.exploreOpen);
            const card = (
              <>
                <p className="text-sm text-brand-teal">
                  {localizePlace(university.region || university.city, locale)}
                </p>
                <h3 className="mt-2 font-serif text-xl leading-snug text-brand-ink group-hover:text-brand-teal">
                  {locale === "en" ? university.nameEn : university.nameZh}
                </h3>
                <p className="mt-3 text-sm text-brand-muted">
                  {openCampus
                    ? locale === "en"
                      ? university.areaLabelEn || t.campusHubExplore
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
                className="group border-2 border-brand-deep bg-brand-deep p-5 text-brand-cream transition-colors hover:bg-brand-teal"
              >
                <div className="[&_h3]:text-brand-cream [&_p]:text-brand-cream/75">
                  {card}
                </div>
              </Link>
            ) : (
              <div
                key={university.id}
                className="border border-brand-deep/15 bg-brand-cream p-5 opacity-80"
              >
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
    <section className="mx-auto max-w-6xl px-4 py-16 md:px-6 md:py-20">
      <SectionHeading
        eyebrow="PARTNERS"
        title={t.featuredMerchants}
        description={t.featuredMerchantsDesc}
        href="/merchants"
        linkLabel={t.viewAll}
      />
      {merchants.length ? (
        <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {merchants.slice(0, 6).map((merchant) => (
            <Link
              key={merchant.id}
              href={`/merchants/${merchant.slug}`}
              className="group border-t border-brand-deep/15 pt-5"
            >
              <div className="mb-4 flex items-center gap-3">
                <div
                  className="flex h-12 w-12 items-center justify-center font-serif text-lg text-brand-cream"
                  style={{ backgroundColor: merchant.accent }}
                >
                  {merchant.logoInitials}
                </div>
                <div>
                  <h3 className="font-serif text-xl text-brand-deep group-hover:text-brand-teal">
                    {locale === "en" ? merchant.nameEn : merchant.nameZh}
                  </h3>
                  <p className="text-sm text-brand-deep/55">{merchant.city}</p>
                </div>
              </div>
              <p className="text-base leading-7 text-brand-deep/70">
                {merchant.shortDescriptionZh}
              </p>
              <p className="mt-3 text-sm tracking-wide text-brand-apricot">
                {merchant.offerCount} {t.activeOffers}
              </p>
            </Link>
          ))}
        </div>
      ) : (
        <div className="grid gap-8 border border-brand-deep/10 bg-[#F7F3E8] p-8 md:grid-cols-[1.1fr_0.9fr] md:p-10">
          <div>
            <div className="relative mb-6 aspect-[16/10] w-full max-w-md overflow-hidden bg-brand-mint/40">
              <Image
                src={illustrationForCategorySlug("life")}
                alt=""
                fill
                className="object-cover"
                sizes="420px"
              />
            </div>
            <h3 className="font-serif text-2xl text-brand-deep">
              {t.merchantEmptyTitle}
            </h3>
            <p className="mt-3 max-w-lg text-base leading-7 text-brand-deep/70">
              {t.merchantEmptyDesc}
            </p>
          </div>
          <div className="flex flex-col justify-center gap-4">
            <Button href="/register/merchant">{t.applyMerchant}</Button>
            <Button href="/about" variant="secondary">
              {t.learnPlatform}
            </Button>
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
    <section className="bg-[#F7F3E8]">
      <div className="mx-auto max-w-6xl px-4 py-16 md:px-6 md:py-20">
        <SectionHeading
          eyebrow="HOW IT WORKS"
          title={t.howToUse}
          description={t.howToUseDesc}
          align="center"
        />
        <div className="grid gap-8 md:grid-cols-3">
          {steps.map((step) => (
            <div key={step.n} className="text-center md:text-left">
              <p className="font-serif text-4xl text-brand-apricot">{step.n}</p>
              <h3 className="mt-3 font-serif text-2xl text-brand-deep">
                {step.title}
              </h3>
              <p className="mt-3 text-base leading-7 text-brand-deep/70">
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
    <section className="mx-auto max-w-6xl px-4 py-16 md:px-6 md:py-24">
      <div className="grid items-center gap-10 border-y border-brand-deep/15 py-12 md:grid-cols-[1.2fr_0.8fr] md:py-16">
        <div>
          <p className="font-serif text-sm tracking-[0.14em] text-brand-teal">
            FOR MERCHANTS
          </p>
          <h2 className="mt-3 font-serif text-3xl text-brand-deep md:text-4xl">
            {t.merchantInviteTitle}
          </h2>
          <p className="mt-4 max-w-xl text-base leading-7 text-brand-deep/70 md:text-lg">
            {t.merchantInviteBody}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button href="/register/merchant">{t.applyMerchant}</Button>
            <Button href="/about" variant="secondary">
              {t.learnPlatform}
            </Button>
          </div>
        </div>
        <div className="bg-brand-mint/35 p-8">
          <ul className="space-y-4 text-base leading-7 text-brand-deep/80">
            <li>— {t.merchantBullet1}</li>
            <li>— {t.merchantBullet2}</li>
            <li>— {t.merchantBullet3}</li>
            <li>— {t.merchantBullet4}</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
