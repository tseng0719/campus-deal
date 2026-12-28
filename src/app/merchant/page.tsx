import Link from "next/link";
import { StatBlock } from "@/components/layout/PortalNav";
import { loadOwnMerchant } from "@/lib/data/deal-workflow";
import { merchantEnglishName } from "@/lib/i18n/localize";
import { getRequestLocale, tx } from "@/lib/i18n/server";
import { presentText } from "@/lib/i18n/to-english";
import { merchantStatusLabel } from "@/lib/offers/deal-type";

export default async function MerchantDashboardPage() {
  const locale = await getRequestLocale();
  const en = locale === "en";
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
      <h1 className="font-serif text-3xl text-brand-deep">{tx(locale, "商家 Dashboard", "Merchant dashboard")}</h1>
      <p className="mt-2 text-sm text-brand-deep/65">
        {presentText(locale, merchant?.name, merchantEnglishName(merchant?.slug)) || tx(locale, "尚未建立商家", "Shop not created yet")} · {tx(locale, "合作資格：", "Partnership: ")}
        {merchantStatusLabel(merchant?.status, en)}
      </p>
      {merchant && merchant.status !== "approved" ? (
        <p className="status-banner mt-6 text-sm">
          {merchant.status === "rejected"
            ? tx(locale, "合作申請未通過。", "The partnership application was not approved.")
            : merchant.status === "suspended"
              ? tx(locale, "商家合作資格目前暫停中。", "This shop partnership is currently suspended.")
              : tx(locale, "合作申請審核中，通過後即可建立優惠。", "The partnership is under review. You can create offers after approval.")}
          <Link href="/merchant/profile" className="ml-2 underline underline-offset-4">
            {tx(locale, "查看申請狀態", "View application status")}
          </Link>
        </p>
      ) : null}
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatBlock label={tx(locale, "已上架優惠", "Live offers")} value={String(live)} hint={tx(locale, "公式：狀態為已上架的優惠筆數", "Count of offers currently live")} />
        <StatBlock label={tx(locale, "審核中", "In review")} value={String(reviewing)} hint={tx(locale, "公式：狀態為審核中的優惠筆數", "Count of offers waiting for review")} />
        <StatBlock label={tx(locale, "領取數", "Claims")} value={String(claimed)} hint={tx(locale, "公式：本店優惠已發出的優惠券張數", "Coupons issued for this shop")} />
        <StatBlock
          label={tx(locale, "核銷率", "Redemption rate")}
          value={`${rate}%`}
          hint={tx(locale, `公式：已核銷張數 ÷ 領取張數 × 100。目前已核銷 ${used} 張`, `Redeemed coupons ÷ claimed coupons × 100. ${used} redeemed so far`)}
        />
      </div>
    </div>
  );
}
