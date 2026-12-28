import Link from "next/link";
import { ArchiveOfferButton } from "@/components/merchant/MerchantForms";
import { WorkflowOfferSummary } from "@/components/offers/WorkflowOfferSummary";
import { Button } from "@/components/ui/Button";
import { loadOwnMerchant, loadWorkflowOffers } from "@/lib/data/deal-workflow";
import { getRequestLocale, tx } from "@/lib/i18n/server";
import { presentText } from "@/lib/i18n/to-english";

export default async function MerchantOffersPage() {
  const locale = await getRequestLocale();
  const { merchant } = await loadOwnMerchant();
  const offers = merchant ? await loadWorkflowOffers({ merchantId: merchant.id }) : [];
  const approved = merchant?.status === "approved";

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-serif text-3xl text-brand-deep">{tx(locale, "優惠活動列表", "Offers")}</h1>
        {approved ? <Button href="/merchant/offers/new">{tx(locale, "新增優惠", "New offer")}</Button> : null}
      </div>
      {!approved ? (
        <p className="status-banner mt-6 text-sm">
          {tx(locale, "商家合作資格通過審核後，才能建立優惠。", "You can create offers after the shop partnership is approved.")}
        </p>
      ) : null}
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
                    {tx(locale, "審核意見", "Review note")}
                    {review.universityId
                      ? ` (${presentText(locale, offer.schools.find((s) => s.id === review.universityId)?.name) || tx(locale, "學校", "School")})`
                      : ""}
                    {tx(locale, "：", ": ")}
                    {presentText(locale, review.note)}
                  </p>
                ))}
              </div>
              <div className="flex shrink-0 flex-wrap items-start gap-4 text-sm">
                {offer.status === "published" ? (
                  <Link href={`/offers/${offer.slug}`} className="text-brand-teal">
                    {tx(locale, "查看", "View")}
                  </Link>
                ) : null}
                {approved ? (
                  <Link href={`/merchant/offers/${offer.id}/edit`} className="text-brand-teal">
                    {offer.status === "rejected" ? tx(locale, "修改並重新送審", "Edit and resubmit") : tx(locale, "編輯", "Edit")}
                  </Link>
                ) : null}
                {offer.status !== "archived" ? <ArchiveOfferButton offerId={offer.id} /> : null}
              </div>
            </div>
          );
        })}
        {!offers.length ? (
          <p className="text-sm text-brand-deep/55">
            {tx(locale, "尚未建立優惠。送出後會依優惠類型進入審核。", "No offers yet. After you submit, the offer goes to review based on its type.")}
          </p>
        ) : null}
      </div>
    </div>
  );
}
