"use client";

import { trackExternalClick } from "@/app/offers/actions";
import { Button } from "@/components/ui/Button";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { localizeOffer } from "@/lib/i18n/localize";
import type { Offer } from "@/lib/types";
import { useState } from "react";

export function OfferCta({ offer }: { offer: Offer }) {
  const { locale, t } = useLocale();
  const localized = localizeOffer(offer, locale);
  const [showCode, setShowCode] = useState(false);
  const [showHowto, setShowHowto] = useState(false);

  if (offer.sourceType === "merchant") {
    return (
      <div className="space-y-3">
        <Button href="/login" className="w-full">
          {t.claimCoupon}
        </Button>
        <p className="text-sm leading-5 text-brand-deep/55">{t.claimHint}</p>
      </div>
    );
  }

  if (offer.redemptionType === "external_link" && offer.sourceUrl) {
    return (
      <div className="space-y-3">
        <a
          href={offer.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-full items-center justify-center bg-brand-deep px-5 py-3 text-base text-brand-cream hover:bg-brand-teal"
          onClick={() => {
            void trackExternalClick(offer.id, "offer-detail");
          }}
        >
          {t.goOfficialSite}
        </a>
        <p className="text-sm leading-5 text-brand-deep/55">{t.curatedHint}</p>
      </div>
    );
  }

  if (offer.redemptionType === "official_code") {
    return (
      <div className="space-y-3">
        <Button type="button" className="w-full" onClick={() => setShowCode((v) => !v)}>
          {t.viewOfficialCode}
        </Button>
        {showCode ? (
          <p className="border border-brand-deep/10 bg-brand-cream px-3 py-2 font-mono text-base">
            {offer.officialPromoCode ||
              (locale === "en"
                ? "Check the official website for the latest code"
                : "請至官方網站查看最新優惠碼")}
          </p>
        ) : null}
      </div>
    );
  }

  if (offer.redemptionType === "howto") {
    return (
      <div className="space-y-3">
        <Button type="button" className="w-full" onClick={() => setShowHowto((v) => !v)}>
          {t.viewHowTo}
        </Button>
        {showHowto ? (
          <p className="text-base leading-7 text-brand-deep/75">{localized.howToUse}</p>
        ) : null}
        {offer.sourceUrl ? (
          <a
            href={offer.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="block text-base text-brand-teal underline"
            onClick={() => void trackExternalClick(offer.id, "offer-howto")}
          >
            {t.viewOfficialGuide}
          </a>
        ) : null}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="border border-brand-apricot/40 bg-brand-peach/40 px-4 py-3 text-base text-brand-deep">
        {t.showStudentId}
      </div>
      {offer.sourceUrl ? (
        <a
          href={offer.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-full items-center justify-center border border-brand-deep/25 px-5 py-3 text-base text-brand-deep hover:border-brand-deep"
          onClick={() => void trackExternalClick(offer.id, "offer-student-id")}
        >
          {t.viewOfficialGuide}
        </a>
      ) : null}
      <p className="text-sm leading-5 text-brand-deep/55">{localized.howToUse}</p>
    </div>
  );
}
