"use client";

import Image from "next/image";
import Link from "next/link";
import { OfferCard } from "@/components/offers/OfferCard";
import { Button } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { campusStories, merchants } from "@/data/mock";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { localizeMerchant, localizeStory } from "@/lib/i18n/localize";
import { illustrationForCategorySlug } from "@/lib/illustrations";
import type { Offer } from "@/lib/types";
import { formatDate } from "@/lib/utils";

const storyImages = [
  illustrationForCategorySlug("food"),
  illustrationForCategorySlug("leisure"),
  illustrationForCategorySlug("fashion"),
];

const toneBg = {
  mint: "bg-[#D9E8E4]",
  peach: "bg-[#F4DED2]",
  butter: "bg-[#F7E9B8]",
  teal: "bg-[#C9DED9]",
} as const;

export function PopularOffers({ offers }: { offers: Offer[] }) {
  const { t } = useLocale();
  const popular = offers.slice(0, 3);
  if (!popular.length) return null;

  return (
    <section className="mx-auto max-w-6xl px-4 py-16 md:px-6 md:py-20">
      <SectionHeading
        eyebrow="THIS WEEK"
        title={t.popularThisWeek}
        description={t.popularDesc}
        href="/offers"
        linkLabel={t.viewAll}
      />
      <div className="space-y-8">
        <OfferCard offer={popular[0]} layout="featured" />
        <div className="grid gap-8 md:grid-cols-2">
          {popular.slice(1).map((offer) => (
            <OfferCard key={offer.id} offer={offer} layout="magazine" />
          ))}
        </div>
      </div>
    </section>
  );
}

export function NewestOffers({ offers }: { offers: Offer[] }) {
  const { t } = useLocale();
  const newest = offers.slice(0, 4);
  if (!newest.length) return null;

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
        <div className="grid gap-8 md:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-1">
            {newest.map((offer) => (
              <OfferCard key={offer.id} offer={offer} layout="horizontal" />
            ))}
          </div>
          <div className="border border-brand-deep/10 bg-brand-cream p-6 md:p-8">
            <p className="font-serif text-base tracking-[0.16em] text-brand-teal">
              {t.editorsNote}
            </p>
            <h3 className="mt-3 font-serif text-2xl text-brand-deep">
              {t.editorsTitle}
            </h3>
            <p className="mt-4 text-base leading-7 text-brand-deep/70">
              {t.editorsDesc}
            </p>
            <Button href="/campus-life" variant="ghost" className="mt-6 px-0">
              {t.enterCampusLife}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ExpiringOffers({ offers }: { offers: Offer[] }) {
  const { t } = useLocale();
  if (!offers.length) return null;

  return (
    <section className="mx-auto max-w-6xl px-4 py-16 md:px-6 md:py-20">
      <SectionHeading
        eyebrow="ENDING SOON"
        title={t.expiringSoon}
        description={t.expiringDesc}
      />
      <div className="grid gap-6 md:grid-cols-3">
        {offers.map((offer) => (
          <OfferCard key={offer.id} offer={offer} layout="compact" />
        ))}
      </div>
    </section>
  );
}

export function CampusLifePreview() {
  const { locale, t } = useLocale();

  return (
    <section className="border-y border-brand-deep/10 bg-brand-cream">
      <div className="mx-auto max-w-6xl px-4 py-16 md:px-6 md:py-20">
        <SectionHeading
          eyebrow="CAMPUS LIFE"
          title={t.campusLife}
          description={t.campusLifeDesc}
          href="/campus-life"
          linkLabel={t.learnMore}
        />
        <div className="grid gap-6 md:grid-cols-3">
          {campusStories.map((story, index) => {
            const localized = localizeStory(story, locale);
            return (
              <article
                key={story.id}
                className={`flex flex-col overflow-hidden ${toneBg[story.tone]} ${
                  index === 1 ? "md:translate-y-6" : ""
                }`}
              >
                <div className="relative aspect-[16/10] w-full">
                  <Image
                    src={storyImages[index] ?? storyImages[0]}
                    alt={localized.title}
                    fill
                    className="object-cover"
                    sizes="320px"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <p className="text-sm tracking-[0.14em] text-brand-deep/55">
                      {story.campus} · {formatDate(story.publishedAt)}
                    </p>
                    <h3 className="mt-3 font-serif text-xl leading-snug text-brand-deep">
                      {localized.title}
                    </h3>
                    <p className="mt-3 text-base leading-7 text-brand-deep/70">
                      {localized.excerpt}
                    </p>
                  </div>
                  <p className="mt-6 text-base text-brand-deep/60">— {story.author}</p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function FeaturedMerchants() {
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
      <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {merchants.slice(0, 6).map((merchant) => {
          const m = localizeMerchant(merchant, locale);
          return (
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
                    {m.name}
                  </h3>
                  <p className="text-sm text-brand-deep/55">{merchant.city}</p>
                </div>
              </div>
              <p className="text-base leading-7 text-brand-deep/70">{m.short}</p>
              <p className="mt-3 text-sm tracking-wide text-brand-apricot">
                {merchant.offerCount} {t.activeOffers}
              </p>
            </Link>
          );
        })}
      </div>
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
          <p className="font-serif text-base tracking-[0.18em] text-brand-teal">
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
