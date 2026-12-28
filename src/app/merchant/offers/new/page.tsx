import { WorkflowNotice } from "@/components/layout/WorkflowNotice";
import { MerchantOfferForm } from "@/components/merchant/MerchantForms";
import { loadOwnMerchant } from "@/lib/data/deal-workflow";
import { fetchUniversities } from "@/lib/data/universities";
import { getRequestLocale, tx } from "@/lib/i18n/server";
import { presentText } from "@/lib/i18n/to-english";
import { hasWorkflowSchema } from "@/lib/workflow-schema";

export default async function NewOfferPage() {
  const locale = await getRequestLocale();
  const { supabase, merchant } = await loadOwnMerchant();
  if (!(await hasWorkflowSchema())) return <WorkflowNotice title={tx(locale, "新增優惠", "New offer")} />;
  if (merchant?.status !== "approved") {
    return (
      <div className="max-w-xl">
        <h1 className="font-serif text-3xl text-brand-deep">{tx(locale, "新增優惠", "New offer")}</h1>
        <p className="status-banner mt-6 text-sm">
          {tx(locale, "商家合作資格通過審核後，才能建立優惠。", "You can create offers after the shop partnership is approved.")}
        </p>
      </div>
    );
  }
  const [{ data: categories }, schools] = await Promise.all([
    supabase.from("categories").select("id, name_zh, name_en").order("sort_order"),
    fetchUniversities(),
  ]);
  return (
    <div className="max-w-2xl">
      <h1 className="font-serif text-3xl text-brand-deep">{tx(locale, "新增優惠", "New offer")}</h1>
      <p className="mt-2 text-sm text-brand-deep/65">
        {tx(
          locale,
          "系統會依優惠類型分配審核者，審核通過後才會公開並開放領券。",
          "The reviewer depends on the offer type. The offer goes public and can be claimed after approval.",
        )}
      </p>
      <MerchantOfferForm
        categories={(categories ?? []).map((row) => ({ id: row.id, name: presentText(locale, row.name_zh, row.name_en) }))}
        schools={schools.map((school) => ({ id: school.id, name: presentText(locale, school.nameZh, school.nameEn) }))}
      />
    </div>
  );
}
