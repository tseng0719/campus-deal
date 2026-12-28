import { updateMerchantInfo } from "@/app/admin/actions";
import { AdminForm } from "@/components/admin/AdminForm";
import { ReviewActions } from "@/components/admin/ReviewActions";
import { WorkflowNotice } from "@/components/layout/WorkflowNotice";
import { StatusChip } from "@/components/offers/WorkflowOfferSummary";
import { reviewMerchant } from "@/app/admin/ops-actions";
import { ContentPhoto } from "@/components/ui/ContentPhoto";
import { PhotoField } from "@/components/ui/PhotoField";
import { requireSuperAdminPage } from "@/lib/admin-scope";
import { loadPhotos } from "@/lib/content-photos";
import { merchantEnglishName } from "@/lib/i18n/localize";
import { getRequestLocale, tx } from "@/lib/i18n/server";
import { presentText } from "@/lib/i18n/to-english";
import { merchantStatusLabel } from "@/lib/offers/deal-type";
import { createClient } from "@/lib/supabase/server";
import { hasWorkflowSchema } from "@/lib/workflow-schema";

export default async function AdminMerchantsPage() {
  await requireSuperAdminPage("/admin/merchants");
  const locale = await getRequestLocale();
  const en = locale === "en";
  if (!(await hasWorkflowSchema())) return <WorkflowNotice title={tx(locale, "商家帳號審核", "Merchant account review")} />;
  const supabase = await createClient();
  const [{ data: rows }, { data: applications }, photo] = await Promise.all([
    supabase
      .from("merchants")
      .select("id, slug, name, status, address, description, short_description, created_at, owner_id")
      .order("created_at", { ascending: false }),
    supabase.from("merchant_applications").select("merchant_id, contact_name, contact_phone, application_note, review_note"),
    loadPhotos(),
  ]);
  const applicationMap = new Map((applications ?? []).map((row) => [row.merchant_id, row]));
  const ordered = [...(rows ?? [])].sort((a, b) => Number(b.status === "pending") - Number(a.status === "pending"));

  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">{tx(locale, "商家帳號審核", "Merchant account review")}</h1>
      <p className="mt-2 text-sm text-brand-deep/65">
        {tx(locale, "商家通過一次資格審核後，即可為各校學生建立優惠。", "After a shop passes eligibility review, it can create deals for students at each school.")}
      </p>
      <div className="mt-8">
        {ordered.map((row) => {
          const application = applicationMap.get(row.id);
          return (
            <div key={row.id} className="flex flex-col justify-between gap-4 border-t border-brand-deep/15 py-5 lg:flex-row">
              <div className="min-w-0 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <ContentPhoto src={photo("merchant", row.id)} alt={presentText(locale, row.name, merchantEnglishName(row.slug))} className="h-12 w-12 rounded-full" sizes="48px" />
                  <p className="font-serif text-lg text-brand-deep">{presentText(locale, row.name, merchantEnglishName(row.slug))}</p>
                  <StatusChip status={row.status} label={merchantStatusLabel(row.status, en)} />
                </div>
                {row.address ? <p className="mt-1 text-sm text-brand-deep/65">{presentText(locale, row.address)}</p> : null}
                {row.description || row.short_description ? (
                  <p className="mt-1 text-sm text-brand-deep/70">{presentText(locale, row.description || row.short_description)}</p>
                ) : null}
                {application?.contact_name ? (
                  <p className="mt-2 text-sm text-brand-deep/70">
                    {tx(locale, "聯絡人：", "Contact: ")}
                    {presentText(locale, application.contact_name)} · {application.contact_phone}
                  </p>
                ) : null}
                {application?.application_note ? (
                  <p className="mt-1 whitespace-pre-line text-sm text-brand-deep/70">
                    {tx(locale, "合作說明：", "Partnership note: ")}
                    {presentText(locale, application.application_note)}
                  </p>
                ) : null}
                {application?.review_note ? (
                  <p className="mt-1 text-sm text-brand-deep/55">
                    {tx(locale, "審核意見：", "Review note: ")}
                    {presentText(locale, application.review_note)}
                  </p>
                ) : null}
                <details className="mt-3 text-sm">
                  <summary className="cursor-pointer text-brand-teal">{tx(locale, "編輯商家資料與照片", "Edit shop details and photo")}</summary>
                  <div className="mt-4 border border-brand-deep/10 p-4">
                    <AdminForm action={updateMerchantInfo} submitLabel={tx(locale, "儲存修改", "Save changes")}>
                      <input type="hidden" name="id" value={row.id} />
                      <PhotoField current={photo("merchant", row.id)} label={tx(locale, "商家照片", "Shop photo")} />
                      <label className="block">
                        {tx(locale, "商家名稱", "Shop name")}
                        <input name="name" required maxLength={120} defaultValue={row.name} className="field-input" />
                      </label>
                      <label className="block">
                        {tx(locale, "地址", "Address")}
                        <input name="address" maxLength={200} defaultValue={row.address ?? ""} className="field-input" />
                      </label>
                      <label className="block">
                        {tx(locale, "簡介", "Description")}
                        <textarea name="description" rows={3} defaultValue={row.description || row.short_description || ""} className="field-input" />
                      </label>
                    </AdminForm>
                  </div>
                </details>
              </div>
              <div className="w-full shrink-0 lg:w-72">
                {row.status === "approved" ? (
                  <ReviewActions
                    action={reviewMerchant}
                    id={row.id}
                    approveStatus="approved"
                    rejectStatus="suspended"
                    approveLabel={tx(locale, "核准", "Approve")}
                    rejectLabel={tx(locale, "暫停合作", "Suspend partnership")}
                    requireRejectNote
                    hideApprove
                  />
                ) : (
                  <ReviewActions
                    action={reviewMerchant}
                    id={row.id}
                    approveStatus="approved"
                    rejectStatus="rejected"
                    approveLabel={row.status === "suspended" ? tx(locale, "恢復合作", "Restore partnership") : tx(locale, "核准合作", "Approve partnership")}
                    rejectLabel={tx(locale, "退回", "Send back")}
                    requireRejectNote
                  />
                )}
              </div>
            </div>
          );
        })}
        {!ordered.length ? <p className="text-sm text-brand-deep/55">{tx(locale, "目前沒有商家申請。", "There are no merchant applications.")}</p> : null}
      </div>
    </div>
  );
}
