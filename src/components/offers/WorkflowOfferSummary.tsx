import { ContentPhoto } from "@/components/ui/ContentPhoto";
import type { WorkflowOffer } from "@/lib/data/deal-workflow";
import { taipeiDate } from "@/lib/data/deal-workflow";
import { dealTypeLabel, offerStatusLabel, reviewStatusLabel, statusTone } from "@/lib/offers/deal-type";

export function StatusChip({ status, label }: { status: string; label: string }) {
  return <span className={`inline-block px-2 py-0.5 text-xs ${statusTone(status)}`}>{label}</span>;
}

export function WorkflowOfferSummary({ offer, showMerchant = false }: { offer: WorkflowOffer; showMerchant?: boolean }) {
  const partnership = offer.dealType === "campus_partnership";
  return (
    <div className="flex min-w-0 flex-col gap-4 sm:flex-row">
    <ContentPhoto src={offer.photoUrl} alt={offer.title} className="aspect-[4/3] w-36" sizes="144px" />
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-2">
        <StatusChip status={offer.status} label={offerStatusLabel(offer.status)} />
        <span className="text-xs text-brand-teal">{dealTypeLabel(offer.dealType)}</span>
      </div>
      <p className="mt-2 font-serif text-lg text-brand-deep">{offer.title}</p>
      <p className="mt-1 text-sm text-brand-deep/65">
        {showMerchant ? `${offer.merchantName} · ` : ""}
        {offer.discountLabel} · {taipeiDate(offer.startsAt)} 至 {taipeiDate(offer.endsAt) || "未設定"}
      </p>
      <p className="mt-1 text-sm text-brand-deep/55">
        已領取 {offer.claimCount} / {offer.stockTotal} · 剩餘 {offer.stockRemaining}
      </p>
      {partnership ? (
        <div className="mt-2 text-sm text-brand-deep/70">
          <p>合作單位：{offer.partnershipUnit || "未填寫"}</p>
          <ul className="mt-1 flex flex-wrap gap-2">
            {offer.schools.map((school) => (
              <li key={school.id} className={`px-2 py-0.5 text-xs ${statusTone(school.status)}`}>
                {school.name} · {reviewStatusLabel(school.status)}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="mt-2 text-sm text-brand-deep/70">
          適用學校：{offer.schools.length ? offer.schools.map((school) => school.name).join("、") : "所有已驗證學生"}
        </p>
      )}
    </div>
    </div>
  );
}

export function WorkflowOfferDetails({ offer }: { offer: WorkflowOffer }) {
  return (
    <div className="mt-3 max-w-2xl space-y-2 text-sm leading-6 text-brand-deep/75">
      <p className="whitespace-pre-line">{offer.description}</p>
      {offer.terms.length ? (
        <ul className="list-disc pl-5">
          {offer.terms.map((term, index) => (
            <li key={`${index}-${term}`}>{term}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
