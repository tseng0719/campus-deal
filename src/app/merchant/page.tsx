import { StatBlock } from "@/components/layout/PortalNav";
import { createClient } from "@/lib/supabase/server";

export default async function MerchantDashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: merchant } = await supabase
    .from("merchants")
    .select("id, name, status")
    .eq("owner_id", user?.id ?? "")
    .maybeSingle();

  const { data: offers } = merchant
    ? await supabase.from("offers").select("id, status, claim_count").eq("merchant_id", merchant.id)
    : { data: [] };
  const offerIds = (offers ?? []).map((row) => row.id);
  const { data: coupons } = offerIds.length
    ? await supabase.from("coupons").select("id, status").in("offer_id", offerIds)
    : { data: [] };
  const claimed = (coupons ?? []).length;
  const used = (coupons ?? []).filter((row) => row.status === "used").length;
  const live = (offers ?? []).filter((row) => row.status === "published").length;
  const rate = claimed ? Math.round((used / claimed) * 100) : 0;

  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">商家 Dashboard</h1>
      <p className="mt-2 text-sm text-brand-deep/65">
        {merchant?.name || "尚未建立商家"} · 審核狀態：{merchant?.status || "無"}
      </p>
      <div className="mt-8 grid gap-6 sm:grid-cols-3">
        <StatBlock label="進行中優惠" value={String(live)} hint="狀態為 published 的合作優惠" />
        <StatBlock label="領取數" value={String(claimed)} hint="學生成功領取的優惠券" />
        <StatBlock label="核銷率" value={`${rate}%`} hint="已核銷張數 ÷ 已領取張數" />
      </div>
    </div>
  );
}
