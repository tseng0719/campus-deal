import Link from "next/link";
import { ArchiveOfferButton } from "@/components/merchant/MerchantForms";
import { WorkflowOfferSummary } from "@/components/offers/WorkflowOfferSummary";
import { Button } from "@/components/ui/Button";
import { loadOwnMerchant, loadWorkflowOffers } from "@/lib/data/deal-workflow";

export default async function MerchantOffersPage() {
  const { merchant } = await loadOwnMerchant();
  const offers = merchant ? await loadWorkflowOffers({ merchantId: merchant.id }) : [];
  const approved = merchant?.status === "approved";

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-serif text-3xl text-brand-deep">優惠活動列表</h1>
        {approved ? <Button href="/merchant/offers/new">新增優惠</Button> : null}
      </div>
      {!approved ? <p className="status-banner mt-6 text-sm">商家合作資格通過審核後，才能建立優惠。</p> : null}
      <div className="mt-8">
        {offers.map((offer) => {
          const notes = offer.reviews.filter(
            (review) => review.decision !== "approved" && review.note && (!offer.submittedAt || review.createdAt >= offer.submittedAt),
          );
          return (
            <div key={offer.id} className="flex flex-col justify-between gap-3 border-t border-brand-deep/15 py-5 sm:flex-row">
              <div className="min-w-0">
                <WorkflowOfferSummary offer={offer} />
                {notes.map((review) => (
                  <p key={`${review.createdAt}-${review.universityId}`} className="mt-2 text-sm text-brand-deep">
                    審核意見
                    {review.universityId ? `（${offer.schools.find((s) => s.id === review.universityId)?.name ?? "學校"}）` : ""}：
                    {review.note}
                  </p>
                ))}
              </div>
              <div className="flex shrink-0 flex-wrap items-start gap-4 text-sm">
                {offer.status === "published" ? (
                  <Link href={`/offers/${offer.slug}`} className="text-brand-teal">
                    查看
                  </Link>
                ) : null}
                {approved ? (
                  <Link href={`/merchant/offers/${offer.id}/edit`} className="text-brand-teal">
                    {offer.status === "rejected" ? "修改並重新送審" : "編輯"}
                  </Link>
                ) : null}
                {offer.status !== "archived" ? <ArchiveOfferButton offerId={offer.id} /> : null}
              </div>
            </div>
          );
        })}
        {!offers.length ? <p className="text-sm text-brand-deep/55">尚未建立優惠。送出後會依優惠類型進入審核。</p> : null}
      </div>
    </div>
  );
}
