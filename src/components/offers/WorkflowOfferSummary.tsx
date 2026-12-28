"use client";

import { ContentPhoto } from "@/components/ui/ContentPhoto";
import type { WorkflowOffer } from "@/lib/data/deal-workflow";
import { merchantEnglishName, offerEnglishDiscount, offerEnglishTitle } from "@/lib/i18n/localize";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { formatStudentDate } from "@/lib/student-format";
import { presentText } from "@/lib/i18n/to-english";
import { dealTypeLabel, offerStatusLabel, reviewStatusLabel, statusTone } from "@/lib/offers/deal-type";

export function StatusChip({ status, label }: { status: string; label: string }) {
  return <span className={`inline-block px-2 py-0.5 text-xs ${statusTone(status)}`}>{label}</span>;
}

export function WorkflowOfferSummary({ offer, showMerchant = false }: { offer: WorkflowOffer; showMerchant?: boolean }) {
  const { locale } = useLocale();
  const en = locale === "en";
  const partnership = offer.dealType === "campus_partnership";
  return (
    <div className="flex min-w-0 flex-col gap-4 sm:flex-row">
    <ContentPhoto src={offer.photoUrl} alt={presentText(locale, offer.title, offerEnglishTitle(offer.slug, offer.titleEn))} className="aspect-[4/3] w-36" sizes="144px" />
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-2">
        <StatusChip status={offer.status} label={offerStatusLabel(offer.status, en)} />
        <span className="text-xs text-brand-teal">{dealTypeLabel(offer.dealType, en)}</span>
      </div>
      <p className="mt-2 font-serif text-lg text-brand-deep">{presentText(locale, offer.title, offerEnglishTitle(offer.slug, offer.titleEn))}</p>
      <p className="mt-1 text-sm text-brand-deep/65">
        {showMerchant ? `${presentText(locale, offer.merchantName, merchantEnglishName(offer.merchantSlug))} · ` : ""}
        {presentText(locale, offer.discountLabel, offerEnglishDiscount(offer.slug, offer.discountLabelEn))} · {formatStudentDate(offer.startsAt)} {en ? "to" : "至"} {formatStudentDate(offer.endsAt) || (en ? "Not set" : "未設定")}
      </p>
      <p className="mt-1 text-sm text-brand-deep/55">
        {en
          ? `Claimed ${offer.claimCount} / ${offer.stockTotal} · ${offer.stockRemaining} left`
          : `已領取 ${offer.claimCount} / ${offer.stockTotal} · 剩餘 ${offer.stockRemaining}`}
      </p>
      {partnership ? (
        <div className="mt-2 text-sm text-brand-deep/70">
          <p>{en ? "Partner unit: " : "合作單位："}{presentText(locale, offer.partnershipUnit) || (en ? "Not filled" : "未填寫")}</p>
          <ul className="mt-1 flex flex-wrap gap-2">
            {offer.schools.map((school) => (
              <li key={school.id} className={`px-2 py-0.5 text-xs ${statusTone(school.status)}`}>
                {presentText(locale, school.name, school.nameEn)} · {reviewStatusLabel(school.status, en)}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="mt-2 text-sm text-brand-deep/70">
          {en ? "Eligible schools: " : "適用學校："}
          {offer.schools.length ? offer.schools.map((school) => presentText(locale, school.name, school.nameEn)).join(en ? ", " : "、") : en ? "All verified students" : "所有已驗證學生"}
        </p>
      )}
    </div>
    </div>
  );
}

export function WorkflowOfferDetails({ offer }: { offer: WorkflowOffer }) {
  const { locale } = useLocale();
  const en = locale === "en";
  return (
    <div className="mt-4 space-y-2 text-sm leading-7 text-brand-deep/80">
      <p>{presentText(locale, offer.description, offer.descriptionEn)}</p>
      {offer.terms.length ? (
        <ul className="list-disc pl-5">
          {offer.terms.map((term) => (
            <li key={term}>{presentText(locale, term)}</li>
          ))}
        </ul>
      ) : null}
      <p className="text-brand-deep/55">{en ? "Students see this copy after approval." : "審核通過後，學生會看到這些內容。"}</p>
    </div>
  );
}
