import { notFound } from "next/navigation";
import { WorkflowNotice } from "@/components/layout/WorkflowNotice";
import { MerchantOfferForm } from "@/components/merchant/MerchantForms";
import { loadOwnMerchant, loadWorkflowOffers, taipeiDate } from "@/lib/data/deal-workflow";
import { fetchUniversities } from "@/lib/data/universities";
import { getRequestLocale, tx } from "@/lib/i18n/server";
import { presentText } from "@/lib/i18n/to-english";
import { hasWorkflowSchema } from "@/lib/workflow-schema";

export default async function EditOfferPage({ params }: { params: Promise<{ id: string }> }) {
  const locale = await getRequestLocale();
  const { id } = await params;
  const { supabase, merchant } = await loadOwnMerchant();
  if (!(await hasWorkflowSchema())) return <WorkflowNotice title={tx(locale, "編輯優惠", "Edit offer")} />;
  if (!merchant) notFound();
  const [offer] = await loadWorkflowOffers({ merchantId: merchant.id, offerId: id });
  if (!offer) notFound();
  if (merchant.status !== "approved") {
    return (
      <div className="max-w-xl">
        <h1 className="font-serif text-3xl text-brand-deep">{tx(locale, "編輯優惠", "Edit offer")}</h1>
        <p className="status-banner mt-6 text-sm">
          {tx(locale, "商家合作資格通過審核後，才能編輯優惠。", "You can edit offers after the shop partnership is approved.")}
        </p>
      </div>
    );
  }
  const [{ data: categories }, schools] = await Promise.all([
    supabase.from("categories").select("id, name_zh, name_en").order("sort_order"),
    fetchUniversities(),
  ]);
  const options = schools.map((school) => ({ id: school.id, name: presentText(locale, school.nameZh, school.nameEn) }));
  for (const school of offer.schools) {
    if (!options.some((option) => option.id === school.id)) options.push({ id: school.id, name: presentText(locale, school.name) });
  }
  const rejection = offer.status === "rejected" ? offer.reviews.find((review) => review.decision === "rejected") : null;

  return (
    <div className="max-w-2xl">
      <h1 className="font-serif text-3xl text-brand-deep">{tx(locale, "編輯優惠", "Edit offer")}</h1>
      {rejection?.note ? (
        <p className="status-banner mt-4 text-sm">
          {tx(locale, "退回原因：", "Rejection note: ")}
          {presentText(locale, rejection.note)}
        </p>
      ) : null}
      <MerchantOfferForm
        categories={(categories ?? []).map((row) => ({ id: row.id, name: presentText(locale, row.name_zh, row.name_en) }))}
        schools={options}
        draft={{
          id: offer.id,
          dealType: offer.dealType === "campus_partnership" ? "campus_partnership" : "merchant_deal",
          title: offer.title,
          categoryId: offer.categoryId,
          discountLabel: offer.discountLabel,
          startsAt: taipeiDate(offer.startsAt),
          endsAt: taipeiDate(offer.endsAt),
          stockTotal: offer.stockTotal,
          claimCount: offer.claimCount,
          description: offer.description,
          terms: offer.terms,
          partnershipUnit: offer.partnershipUnit,
          schoolIds: offer.schools.map((school) => school.id),
          status: offer.status,
          photoUrl: offer.photoUrl,
        }}
      />
    </div>
  );
}
