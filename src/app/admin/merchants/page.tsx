import { ReviewActions } from "@/components/admin/ReviewActions";
import { WorkflowNotice } from "@/components/layout/WorkflowNotice";
import { StatusChip } from "@/components/offers/WorkflowOfferSummary";
import { reviewMerchant } from "@/app/admin/ops-actions";
import { requireSuperAdminPage } from "@/lib/admin-scope";
import { merchantStatusLabel } from "@/lib/offers/deal-type";
import { createClient } from "@/lib/supabase/server";
import { hasWorkflowSchema } from "@/lib/workflow-schema";

export default async function AdminMerchantsPage() {
  await requireSuperAdminPage("/admin/merchants");
  if (!(await hasWorkflowSchema())) return <WorkflowNotice title="商家資格審核" />;
  const supabase = await createClient();
  const [{ data: rows }, { data: applications }] = await Promise.all([
    supabase
      .from("merchants")
      .select("id, name, status, address, description, short_description, created_at, owner_id")
      .order("created_at", { ascending: false }),
    supabase.from("merchant_applications").select("merchant_id, contact_name, contact_phone, application_note, review_note"),
  ]);
  const applicationMap = new Map((applications ?? []).map((row) => [row.merchant_id, row]));
  const ordered = [...(rows ?? [])].sort((a, b) => Number(b.status === "pending") - Number(a.status === "pending"));

  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">商家資格審核</h1>
      <p className="mt-2 text-sm text-brand-deep/65">商家通過一次資格審核後，即可為各校學生建立優惠。</p>
      <div className="mt-8">
        {ordered.map((row) => {
          const application = applicationMap.get(row.id);
          return (
            <div key={row.id} className="flex flex-col justify-between gap-4 border-t border-brand-deep/15 py-5 lg:flex-row">
              <div className="min-w-0 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-serif text-lg text-brand-deep">{row.name}</p>
                  <StatusChip status={row.status} label={merchantStatusLabel(row.status)} />
                </div>
                {row.address ? <p className="mt-1 text-sm text-brand-deep/65">{row.address}</p> : null}
                {row.description || row.short_description ? (
                  <p className="mt-1 text-sm text-brand-deep/70">{row.description || row.short_description}</p>
                ) : null}
                {application?.contact_name ? (
                  <p className="mt-2 text-sm text-brand-deep/70">
                    聯絡人：{application.contact_name} · {application.contact_phone}
                  </p>
                ) : null}
                {application?.application_note ? (
                  <p className="mt-1 whitespace-pre-line text-sm text-brand-deep/70">合作說明：{application.application_note}</p>
                ) : null}
                {application?.review_note ? (
                  <p className="mt-1 text-sm text-brand-deep/55">審核意見：{application.review_note}</p>
                ) : null}
              </div>
              <div className="w-full shrink-0 lg:w-72">
                {row.status === "approved" ? (
                  <ReviewActions
                    action={reviewMerchant}
                    id={row.id}
                    approveStatus="approved"
                    rejectStatus="suspended"
                    approveLabel="核准"
                    rejectLabel="暫停合作"
                    requireRejectNote
                    hideApprove
                  />
                ) : (
                  <ReviewActions
                    action={reviewMerchant}
                    id={row.id}
                    approveStatus="approved"
                    rejectStatus="rejected"
                    approveLabel={row.status === "suspended" ? "恢復合作" : "核准合作"}
                    rejectLabel="退回"
                    requireRejectNote
                  />
                )}
              </div>
            </div>
          );
        })}
        {!ordered.length ? <p className="text-sm text-brand-deep/55">目前沒有商家申請。</p> : null}
      </div>
    </div>
  );
}
