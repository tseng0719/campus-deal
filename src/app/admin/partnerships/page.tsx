import { MerchantDealEditor } from "@/components/admin/MerchantDealEditor";
import { ReviewActions } from "@/components/admin/ReviewActions";
import { WorkflowNotice } from "@/components/layout/WorkflowNotice";
import { StatusChip, WorkflowOfferDetails, WorkflowOfferSummary } from "@/components/offers/WorkflowOfferSummary";
import { reviewCampusPartnership, reviewMerchantDeal } from "@/app/admin/ops-actions";
import { requireAdminPage } from "@/lib/admin-scope";
import { loadWorkflowOffers } from "@/lib/data/deal-workflow";
import { getRequestLocale, tx } from "@/lib/i18n/server";
import { presentText } from "@/lib/i18n/to-english";
import { reviewStatusLabel } from "@/lib/offers/deal-type";
import { createClient } from "@/lib/supabase/server";
import { hasWorkflowSchema } from "@/lib/workflow-schema";

export default async function AdminPartnershipsPage() {
  const scope = await requireAdminPage("/admin/partnerships");
  const locale = await getRequestLocale();
  const en = locale === "en";
  if (!(await hasWorkflowSchema())) return <WorkflowNotice title={tx(locale, "校級特約優惠審核", "Campus partnership review")} />;
  const all = await loadWorkflowOffers({
    dealType: "campus_partnership",
    statuses: ["pending_review", "published", "rejected", "expired", "archived"],
  });
  const { data: categories } = scope.role === "super_admin"
    ? await (await createClient()).from("categories").select("id, name_zh, name_en").order("sort_order")
    : { data: [] };
  const categoryOptions = (categories ?? []).map((category) => ({
    id: category.id,
    name_zh: locale === "en" ? presentText(locale, category.name_zh, category.name_en) : category.name_zh,
  }));
  const offers = all
    .map((offer) => ({
      ...offer,
      schools: scope.universityId ? offer.schools.filter((school) => school.id === scope.universityId) : offer.schools,
    }))
    .filter((offer) => offer.schools.length)
    .sort(
      (a, b) =>
        Number(b.schools.some((s) => s.status === "pending")) - Number(a.schools.some((s) => s.status === "pending")),
    );

  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">{tx(locale, "校級特約優惠審核", "Campus partnership review")}</h1>
      <p className="mt-2 text-sm text-brand-deep/65">
        {scope.universityId
          ? tx(
              locale,
              `僅顯示與${scope.schoolName || "本校"}合作的特約優惠。`,
              `Showing partnerships with ${presentText(locale, scope.schoolName) || "this school"}. `,
            )
          : tx(locale, "顯示全站校級特約優惠，由各校管理員確認。", "Showing campus partnerships across the site. Each school admin confirms them. ")}
        {tx(
          locale,
          "多校合作由各校分別確認，確認通過的學校學生才能領取。",
          "Multi-school partnerships are confirmed separately. Only students at confirmed schools can claim the deal.",
        )}
      </p>
      <div className="mt-8">
        {offers.map((offer) => {
          const open = ["pending_review", "published", "rejected"].includes(offer.status);
          return (
            <div key={offer.id} className="border-t border-brand-deep/15 py-5">
              <WorkflowOfferSummary offer={offer} showMerchant />
              <WorkflowOfferDetails offer={offer} />
              {scope.role === "super_admin" ? <MerchantDealEditor offer={offer} categories={categoryOptions} /> : null}
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {offer.schools.map((school) => {
                  const review = offer.reviews.find(
                    (item) => item.universityId === school.id && (!offer.submittedAt || item.createdAt >= offer.submittedAt),
                  );
                  return (
                    <div key={school.id} className="border border-brand-deep/10 p-4">
                      <div className="mb-3 flex flex-wrap items-center gap-2">
                        <p className="text-sm font-medium text-brand-deep">{presentText(locale, school.name, school.nameEn)}</p>
                        <StatusChip status={school.status} label={reviewStatusLabel(school.status, en)} />
                      </div>
                      {review?.note ? (
                        <p className="mb-3 text-sm text-brand-deep/60">
                          {tx(locale, "審核意見：", "Review note: ")}
                          {presentText(locale, review.note)}
                        </p>
                      ) : null}
                      {scope.role === "university_admin" && open && school.status !== "rejected" ? (
                        <ReviewActions
                          action={reviewCampusPartnership}
                          id={offer.id}
                          extra={{ university_id: school.id }}
                          approveStatus="approved"
                          rejectStatus="rejected"
                          approveLabel={tx(locale, "確認合作", "Confirm partnership")}
                          rejectLabel={school.status === "approved" ? tx(locale, "撤銷合作", "Revoke partnership") : tx(locale, "退回", "Send back")}
                          requireRejectNote
                          hideApprove={school.status === "approved"}
                        />
                      ) : null}
                    </div>
                  );
                })}
                {!scope.universityId && offer.status !== "archived" ? (
                  <div className="border border-brand-deep/10 p-4">
                    <p className="mb-3 text-sm font-medium text-brand-deep">{tx(locale, "全站管理", "Site-wide admin")}</p>
                    <ReviewActions
                      action={reviewMerchantDeal}
                      id={offer.id}
                      approveStatus="approved"
                      rejectStatus="archived"
                      approveLabel={tx(locale, "通過", "Approve")}
                      rejectLabel={tx(locale, "整則下架", "Unpublish this deal")}
                      requireRejectNote
                      hideApprove
                    />
                  </div>
                ) : null}
              </div>
            </div>
          );
        })}
        {!offers.length ? <p className="text-sm text-brand-deep/55">{tx(locale, "目前沒有校級特約優惠。", "There are no campus partnerships.")}</p> : null}
      </div>
    </div>
  );
}
