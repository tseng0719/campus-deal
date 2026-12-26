import { StatBlock } from "@/components/layout/PortalNav";
import { createClient } from "@/lib/supabase/server";

export default async function MerchantAnalyticsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: merchant } = await supabase
    .from("merchants")
    .select("id")
    .eq("owner_id", user?.id ?? "")
    .maybeSingle();
  const { data: offers } = merchant
    ? await supabase.from("offers").select("id").eq("merchant_id", merchant.id)
    : { data: [] };
  const offerIds = (offers ?? []).map((row) => row.id);
  const { data: coupons } = offerIds.length
    ? await supabase.from("coupons").select("id, status").in("offer_id", offerIds)
    : { data: [] };
  const claimed = (coupons ?? []).length;
  const used = (coupons ?? []).filter((row) => row.status === "used").length;
  const rate = claimed ? Math.round((used / claimed) * 100) : 0;

  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">優惠成效分析</h1>
      <div className="mt-8 grid gap-6 sm:grid-cols-3">
        <StatBlock label="總領取數" value={String(claimed)} />
        <StatBlock label="總核銷數" value={String(used)} />
        <StatBlock label="核銷率" value={`${rate}%`} />
      </div>
    </div>
  );
}
