import { MerchantAnalytics, type AnalyticsCoupon, type AnalyticsOffer } from "@/components/merchant/MerchantAnalytics";
import { loadOwnMerchant, one, taipeiDate } from "@/lib/data/deal-workflow";
import { dealTypeOf } from "@/lib/offers/deal-type";

const PAGE = 1000;

export default async function MerchantAnalyticsPage() {
  const { supabase, merchant } = await loadOwnMerchant();
  const { data: offerRows } = merchant
    ? await supabase
        .from("offers")
        .select("id, title, status, source_type, deal_type, stock_total, stock_remaining")
        .eq("merchant_id", merchant.id)
        .order("created_at", { ascending: false })
    : { data: [] };

  const offers: AnalyticsOffer[] = (offerRows ?? []).map((row) => ({
    id: row.id,
    title: row.title,
    status: row.status,
    dealType: dealTypeOf(row.source_type, row.deal_type),
    stockTotal: row.stock_total ?? 0,
    stockRemaining: row.stock_remaining ?? 0,
  }));

  const coupons: AnalyticsCoupon[] = [];
  if (offers.length) {
    const ids = offers.map((offer) => offer.id);
    for (let from = 0; ; from += PAGE) {
      const { data } = await supabase
        .from("coupons")
        .select("id, offer_id, status, claimed_at, used_at, expires_at, redemptions(redeemed_at)")
        .in("offer_id", ids)
        .order("claimed_at", { ascending: true })
        .order("id", { ascending: true })
        .range(from, from + PAGE - 1);
      for (const row of data ?? []) {
        const redemption = one(row.redemptions as { redeemed_at: string } | { redeemed_at: string }[] | null);
        const redeemedAt = redemption?.redeemed_at ?? row.used_at;
        coupons.push({
          offerId: row.offer_id,
          status: row.status,
          claimedOn: taipeiDate(row.claimed_at),
          redeemedOn: row.status === "used" || redemption ? taipeiDate(redeemedAt ?? row.claimed_at) : "",
          expiresOn: taipeiDate(row.expires_at),
        });
      }
      if (!data || data.length < PAGE) break;
    }
  }

  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">優惠成效分析</h1>
      <p className="mt-2 text-sm text-brand-muted">選擇期間、優惠與圖表方式，報表會即時更新。</p>
      <MerchantAnalytics offers={offers} coupons={coupons} today={taipeiDate(new Date().toISOString())} />
    </div>
  );
}
