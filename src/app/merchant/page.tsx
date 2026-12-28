import Link from "next/link";
import { StatBlock } from "@/components/layout/PortalNav";
import { loadOwnMerchant } from "@/lib/data/deal-workflow";
import { merchantStatusLabel } from "@/lib/offers/deal-type";

export default async function MerchantDashboardPage() {
  const { supabase, merchant } = await loadOwnMerchant();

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
  const reviewing = (offers ?? []).filter((row) => row.status === "pending_review").length;
  const rate = claimed ? Math.round((used / claimed) * 100) : 0;

  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">商家 Dashboard</h1>
      <p className="mt-2 text-sm text-brand-deep/65">
        {merchant?.name || "尚未建立商家"} · 合作資格：{merchantStatusLabel(merchant?.status)}
      </p>
      {merchant && merchant.status !== "approved" ? (
        <p className="status-banner mt-6 text-sm">
          {merchant.status === "rejected"
            ? "合作申請未通過。"
            : merchant.status === "suspended"
              ? "商家合作資格目前暫停中。"
              : "合作申請審核中，通過後即可建立優惠。"}
          <Link href="/merchant/profile" className="ml-2 underline underline-offset-4">
            查看申請狀態
          </Link>
        </p>
      ) : null}
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatBlock label="已上架優惠" value={String(live)} hint="公式：狀態為已上架的優惠筆數" />
        <StatBlock label="審核中" value={String(reviewing)} hint="公式：狀態為審核中的優惠筆數" />
        <StatBlock label="領取數" value={String(claimed)} hint="公式：本店優惠已發出的優惠券張數" />
        <StatBlock label="核銷率" value={`${rate}%`} hint={`公式：已核銷張數 ÷ 領取張數 × 100。目前已核銷 ${used} 張`} />
      </div>
    </div>
  );
}
