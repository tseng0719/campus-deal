import Link from "next/link";
import { MerchantDealEditor } from "@/components/admin/MerchantDealEditor";
import { ReviewActions } from "@/components/admin/ReviewActions";
import { WorkflowNotice } from "@/components/layout/WorkflowNotice";
import { WorkflowOfferDetails, WorkflowOfferSummary } from "@/components/offers/WorkflowOfferSummary";
import { reviewMerchantDeal } from "@/app/admin/ops-actions";
import { requireSuperAdminPage } from "@/lib/admin-scope";
import { loadWorkflowOffers } from "@/lib/data/deal-workflow";
import { getRequestLocale, tx } from "@/lib/i18n/server";
import { presentText } from "@/lib/i18n/to-english";
import { createClient } from "@/lib/supabase/server";
import { hasWorkflowSchema } from "@/lib/workflow-schema";

export default async function AdminOffersPage() {
  await requireSuperAdminPage("/admin/offers");
  const locale = await getRequestLocale();
  if (!(await hasWorkflowSchema())) return <WorkflowNotice title={tx(locale, "一般商家優惠審核", "Merchant deal review")} />;
  const supabase = await createClient();
  const [offers, { data: categoryRows }] = await Promise.all([
    loadWorkflowOffers({
      dealType: "merchant_deal",
      statuses: ["pending_review", "published", "rejected", "expired", "archived"],
    }),
    supabase.from("categories").select("id, name_zh, name_en").order("sort_order"),
  ]);
  const categories = (categoryRows ?? []).map((category) => ({
    id: category.id,
    name_zh: locale === "en" ? presentText(locale, category.name_zh, category.name_en) : category.name_zh,
  }));
  const pending = offers.filter((offer) => offer.status === "pending_review");
  const others = offers.filter((offer) => offer.status !== "pending_review");

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-serif text-3xl text-brand-deep">{tx(locale, "一般商家優惠審核", "Merchant deal review")}</h1>
        <Link href="/super-admin/export?kind=offers" className="border border-brand-deep/25 px-3 py-2 text-sm">
          {tx(locale, "匯出 CSV", "Export CSV")}
        </Link>
      </div>
      <p className="mt-2 text-sm text-brand-deep/65">
        {tx(
          locale,
          "由最高管理員統一審核一次，不需逐校審核。指定適用學校不代表該校的正式合作認證。",
          "The super admin reviews each merchant deal once. Naming eligible schools does not mean those schools have a formal partnership.",
        )}
      </p>

      <h2 className="mt-8 font-serif text-xl text-brand-deep">
        {tx(locale, `待審核（${pending.length}）`, `Pending review (${pending.length})`)}
      </h2>
      <div className="mt-3">
        {pending.map((offer) => (
          <div key={offer.id} className="flex flex-col justify-between gap-4 border-t border-brand-deep/15 py-5 lg:flex-row">
            <div className="min-w-0">
              <WorkflowOfferSummary offer={offer} showMerchant />
              <WorkflowOfferDetails offer={offer} />
              <MerchantDealEditor offer={offer} categories={categories} />
            </div>
            <div className="w-full shrink-0 lg:w-72">
              <ReviewActions
                action={reviewMerchantDeal}
                id={offer.id}
                approveStatus="approved"
                rejectStatus="rejected"
                approveLabel={tx(locale, "通過上架", "Approve and publish")}
                rejectLabel={tx(locale, "退回", "Send back")}
                requireRejectNote
              />
            </div>
          </div>
        ))}
        {!pending.length ? (
          <p className="text-sm text-brand-deep/55">
            {tx(locale, "目前沒有待審核的一般商家優惠。", "There are no merchant deals waiting for review.")}
          </p>
        ) : null}
      </div>

      <h2 className="mt-10 font-serif text-xl text-brand-deep">{tx(locale, "其他優惠", "Other deals")}</h2>
      <div className="mt-3">
        {others.map((offer) => (
          <div key={offer.id} className="flex flex-col justify-between gap-4 border-t border-brand-deep/15 py-5 lg:flex-row">
            <div className="min-w-0">
              <WorkflowOfferSummary offer={offer} showMerchant />
              {offer.reviews[0]?.note ? (
                <p className="mt-2 text-sm text-brand-deep/55">
                  {tx(locale, "最近審核意見：", "Latest review note: ")}
                  {presentText(locale, offer.reviews[0].note)}
                </p>
              ) : null}
              <MerchantDealEditor offer={offer} categories={categories} />
            </div>
            {offer.status === "published" ? (
              <div className="w-full shrink-0 lg:w-72">
                <ReviewActions
                  action={reviewMerchantDeal}
                  id={offer.id}
                  approveStatus="approved"
                  rejectStatus="archived"
                  approveLabel={tx(locale, "通過", "Approve")}
                  rejectLabel={tx(locale, "下架", "Unpublish")}
                  requireRejectNote
                  hideApprove
                />
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}
