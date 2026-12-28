import { MerchantDealEditor } from "@/components/admin/MerchantDealEditor";
import { ReviewActions } from "@/components/admin/ReviewActions";
import { WorkflowNotice } from "@/components/layout/WorkflowNotice";
import { StatusChip, WorkflowOfferDetails, WorkflowOfferSummary } from "@/components/offers/WorkflowOfferSummary";
import { reviewCampusPartnership, reviewMerchantDeal } from "@/app/admin/ops-actions";
import { requireAdminPage } from "@/lib/admin-scope";
import { loadWorkflowOffers } from "@/lib/data/deal-workflow";
import { reviewStatusLabel } from "@/lib/offers/deal-type";
import { createClient } from "@/lib/supabase/server";
import { hasWorkflowSchema } from "@/lib/workflow-schema";

export default async function AdminPartnershipsPage() {
  const scope = await requireAdminPage("/admin/partnerships");
  if (!(await hasWorkflowSchema())) return <WorkflowNotice title="校級特約優惠審核" />;
  const all = await loadWorkflowOffers({
    dealType: "campus_partnership",
    statuses: ["pending_review", "published", "rejected", "expired", "archived"],
  });
  const { data: categories } = scope.role === "super_admin"
    ? await (await createClient()).from("categories").select("id, name_zh").order("sort_order")
    : { data: [] };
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
      <h1 className="font-serif text-3xl text-brand-deep">校級特約優惠審核</h1>
      <p className="mt-2 text-sm text-brand-deep/65">
        {scope.universityId ? `僅顯示與${scope.schoolName || "本校"}合作的特約優惠。` : "顯示全站校級特約優惠，由各校管理員確認。"}
        多校合作由各校分別確認，確認通過的學校學生才能領取。
      </p>
      <div className="mt-8">
        {offers.map((offer) => {
          const open = ["pending_review", "published", "rejected"].includes(offer.status);
          return (
            <div key={offer.id} className="border-t border-brand-deep/15 py-5">
              <WorkflowOfferSummary offer={offer} showMerchant />
              <WorkflowOfferDetails offer={offer} />
              {scope.role === "super_admin" ? <MerchantDealEditor offer={offer} categories={categories ?? []} /> : null}
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {offer.schools.map((school) => {
                  const review = offer.reviews.find(
                    (item) => item.universityId === school.id && (!offer.submittedAt || item.createdAt >= offer.submittedAt),
                  );
                  return (
                    <div key={school.id} className="border border-brand-deep/10 p-4">
                      <div className="mb-3 flex flex-wrap items-center gap-2">
                        <p className="text-sm font-medium text-brand-deep">{school.name}</p>
                        <StatusChip status={school.status} label={reviewStatusLabel(school.status)} />
                      </div>
                      {review?.note ? <p className="mb-3 text-sm text-brand-deep/60">審核意見：{review.note}</p> : null}
                      {scope.role === "university_admin" && open && school.status !== "rejected" ? (
                        <ReviewActions
                          action={reviewCampusPartnership}
                          id={offer.id}
                          extra={{ university_id: school.id }}
                          approveStatus="approved"
                          rejectStatus="rejected"
                          approveLabel="確認合作"
                          rejectLabel={school.status === "approved" ? "撤銷合作" : "退回"}
                          requireRejectNote
                          hideApprove={school.status === "approved"}
                        />
                      ) : null}
                    </div>
                  );
                })}
                {!scope.universityId && offer.status !== "archived" ? (
                  <div className="border border-brand-deep/10 p-4">
                    <p className="mb-3 text-sm font-medium text-brand-deep">全站管理</p>
                    <ReviewActions
                      action={reviewMerchantDeal}
                      id={offer.id}
                      approveStatus="approved"
                      rejectStatus="archived"
                      approveLabel="通過"
                      rejectLabel="整則下架"
                      requireRejectNote
                      hideApprove
                    />
                  </div>
                ) : null}
              </div>
            </div>
          );
        })}
        {!offers.length ? <p className="text-sm text-brand-deep/55">目前沒有校級特約優惠。</p> : null}
      </div>
    </div>
  );
}
