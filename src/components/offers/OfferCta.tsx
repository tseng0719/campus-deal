"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { trackExternalClick } from "@/app/offers/actions";
import { claimCoupon } from "@/app/offers/coupon-actions";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { localizeOffer } from "@/lib/i18n/localize";
import { presentText } from "@/lib/i18n/to-english";
import { studentFacingHint, studentFacingLabel, type StudentStatus } from "@/lib/student-status";
import type { Offer } from "@/lib/types";

export function OfferCta({
  offer,
  signedIn = false,
  existingCode = "",
  couponUsed = false,
  studentStatus = "unverified",
  canClaim = false,
  studentRole = "",
  awaitingSync = false,
  schoolEligible = true,
}: {
  offer: Offer;
  schoolEligible?: boolean;
  signedIn?: boolean;
  existingCode?: string;
  couponUsed?: boolean;
  studentStatus?: StudentStatus;
  canClaim?: boolean;
  studentRole?: string;
  awaitingSync?: boolean;
}) {
  const { locale, t } = useLocale();
  const router = useRouter();
  const localized = localizeOffer(offer, locale);
  const [showCode, setShowCode] = useState(false);
  const [showHowto, setShowHowto] = useState(false);
  const [claiming, setClaiming] = useState(false);
  const [claimMessage, setClaimMessage] = useState("");
  const [claimedCode, setClaimedCode] = useState(existingCode);

  if (offer.sourceType === "merchant") {
    return (
      <div className="space-y-3">
        {claimedCode ? (
          <div className="rounded-[1.5rem] bg-brand-mint/30 px-4 py-3">
            <p className="text-sm text-brand-deep/60">
              {couponUsed
                ? locale === "en"
                  ? "Coupon already used"
                  : "這張優惠券已使用"
                : locale === "en"
                  ? "Your code"
                  : "你的核銷碼"}
            </p>
            <p className={`mt-1 font-mono text-lg tracking-widest ${couponUsed ? "text-brand-muted line-through" : ""}`}>
              {claimedCode}
            </p>
            <Link href={couponUsed ? "/student/coupons?view=used" : "/student/coupons"} className="mt-2 inline-block text-sm text-brand-teal">
              {locale === "en" ? "View my coupons →" : "查看我的優惠券 →"}
            </Link>
          </div>
        ) : !signedIn ? (
          <Button
            type="button"
            className="w-full"
            onClick={() => router.push(`/login?next=/offers/${offer.slug}`)}
          >
            {locale === "en" ? "Log in to claim" : "登入後領取"}
          </Button>
        ) : studentRole && studentRole !== "student" ? (
          <p className="text-sm text-brand-deep/70">
            {locale === "en" ? "Only student accounts can claim partner coupons." : "只有學生帳號可以領取合作優惠券。"}
          </p>
        ) : !canClaim ? (
          <div className="space-y-3">
            <p className="text-sm text-brand-deep/70">
              {studentFacingLabel(studentStatus, locale, awaitingSync)} · {studentFacingHint(studentStatus, locale, awaitingSync)}
            </p>
            <Link
              href="/student/verification"
              className="inline-flex w-full items-center justify-center rounded-full bg-brand-deep px-5 py-3 text-base text-brand-cream hover:bg-brand-teal"
            >
              {locale === "en" ? "Verify student status" : "前往學生驗證"}
            </Link>
          </div>
        ) : !schoolEligible ? (
          <p className="rounded-[1.5rem] bg-brand-peach/40 px-4 py-3 text-sm text-brand-deep">
            {locale === "en" ? "This offer is not available to your verified school." : "這則優惠不適用於你驗證的學校。"}
          </p>
        ) : offer.claimLimit > 0 && offer.claimedCount >= offer.claimLimit ? (
          <p className="text-sm text-brand-deep/70">{locale === "en" ? "All coupons have been claimed." : "優惠券已領完。"}</p>
        ) : (
          <Button
            type="button"
            className="w-full"
            disabled={claiming}
            onClick={() => {
              setClaiming(true);
              setClaimMessage("");
              void claimCoupon(offer.id).then((result) => {
                setClaiming(false);
                if (result.error) {
                  setClaimMessage(presentText(locale, result.error));
                  return;
                }
                setClaimedCode(result.code || "");
                router.refresh();
              });
            }}
          >
            {claiming ? (locale === "en" ? "Claiming…" : "領取中…") : t.claimCoupon}
          </Button>
        )}
        {claimMessage ? <p className="text-sm text-brand-deep/70">{claimMessage}</p> : null}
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
          className="inline-flex w-full items-center justify-center rounded-full bg-brand-deep px-5 py-3 text-base text-brand-cream hover:bg-brand-teal"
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
          <p className="rounded-full bg-brand-butter/40 px-4 py-2 font-mono text-base">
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
      <div className="rounded-[1.5rem] bg-brand-peach/40 px-4 py-3 text-base text-brand-deep">
        {t.showStudentId}
      </div>
      {offer.sourceUrl ? (
        <a
          href={offer.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-full items-center justify-center rounded-full bg-brand-sage/25 px-5 py-3 text-base text-brand-deep hover:bg-brand-sage/40"
          onClick={() => void trackExternalClick(offer.id, "offer-student-id")}
        >
          {t.viewOfficialGuide}
        </a>
      ) : null}
      <p className="text-sm leading-5 text-brand-deep/55">{localized.howToUse}</p>
    </div>
  );
}
