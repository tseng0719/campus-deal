import { MerchantProfileForm } from "@/components/merchant/MerchantForms";
import { createClient } from "@/lib/supabase/server";

export default async function MerchantProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: merchant } = await supabase
    .from("merchants")
    .select("name, address, description, status")
    .eq("owner_id", user?.id ?? "")
    .maybeSingle();

  return (
    <div className="max-w-lg">
      <h1 className="font-serif text-3xl text-brand-deep">商家資料管理</h1>
      <p className="mt-2 text-sm text-brand-deep/65">審核狀態：{merchant?.status || "尚未建立"}</p>
      <MerchantProfileForm
        name={merchant?.name ?? ""}
        address={merchant?.address ?? ""}
        description={merchant?.description ?? ""}
      />
    </div>
  );
}
