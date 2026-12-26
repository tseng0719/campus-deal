import { MerchantOfferForm } from "@/components/merchant/MerchantForms";
import { createClient } from "@/lib/supabase/server";

export default async function NewOfferPage() {
  const supabase = await createClient();
  const { data: categories } = await supabase.from("categories").select("id, name_zh").order("sort_order");
  return (
    <div className="max-w-xl">
      <h1 className="font-serif text-3xl text-brand-deep">新增優惠</h1>
      <p className="mt-2 text-sm text-brand-deep/65">送出後會先存成草稿，待管理員通過才會公開並開放領券。</p>
      <MerchantOfferForm categories={(categories ?? []).map((row) => ({ id: row.id, name: row.name_zh }))} />
    </div>
  );
}
