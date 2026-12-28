import { WorkflowNotice } from "@/components/layout/WorkflowNotice";
import { MerchantOfferForm } from "@/components/merchant/MerchantForms";
import { loadOwnMerchant } from "@/lib/data/deal-workflow";
import { fetchUniversities } from "@/lib/data/universities";
import { hasWorkflowSchema } from "@/lib/workflow-schema";

export default async function NewOfferPage() {
  const { supabase, merchant } = await loadOwnMerchant();
  if (!(await hasWorkflowSchema())) return <WorkflowNotice title="新增優惠" />;
  if (merchant?.status !== "approved") {
    return (
      <div className="max-w-xl">
        <h1 className="font-serif text-3xl text-brand-deep">新增優惠</h1>
        <p className="status-banner mt-6 text-sm">商家合作資格通過審核後，才能建立優惠。</p>
      </div>
    );
  }
  const [{ data: categories }, schools] = await Promise.all([
    supabase.from("categories").select("id, name_zh").order("sort_order"),
    fetchUniversities(),
  ]);
  return (
    <div className="max-w-2xl">
      <h1 className="font-serif text-3xl text-brand-deep">新增優惠</h1>
      <p className="mt-2 text-sm text-brand-deep/65">系統會依優惠類型分配審核者，審核通過後才會公開並開放領券。</p>
      <MerchantOfferForm
        categories={(categories ?? []).map((row) => ({ id: row.id, name: row.name_zh }))}
        schools={schools.map((school) => ({ id: school.id, name: school.nameZh }))}
      />
    </div>
  );
}
