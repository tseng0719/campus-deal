import { loadOwnMerchant, one, taipeiTime } from "@/lib/data/deal-workflow";

const couponStatus: Record<string, string> = {
  claimed: "未使用",
  used: "已核銷",
  expired: "已過期",
  cancelled: "已取消",
};

export default async function MerchantRedemptionsPage() {
  const { supabase, merchant } = await loadOwnMerchant();
  const { data: offers } = merchant
    ? await supabase.from("offers").select("id, title").eq("merchant_id", merchant.id)
    : { data: [] };
  const titles = new Map((offers ?? []).map((offer) => [offer.id, offer.title]));
  const [{ data: rows }, { data: coupons }] = merchant
    ? await Promise.all([
        supabase
          .from("redemptions")
          .select("id, redeemed_at, coupons(code, offer_id)")
          .eq("merchant_id", merchant.id)
          .order("redeemed_at", { ascending: false })
          .limit(200),
        titles.size
          ? supabase
              .from("coupons")
              .select("id, offer_id, status, claimed_at, expires_at")
              .in("offer_id", [...titles.keys()])
              .order("claimed_at", { ascending: false })
              .limit(200)
          : Promise.resolve({ data: [] }),
      ])
    : [{ data: [] }, { data: [] }];

  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">領取與核銷紀錄</h1>
      <section className="mt-8">
        <h2 className="font-serif text-xl text-brand-deep">核銷紀錄</h2>
        <ul className="mt-4 text-sm">
          {(rows ?? []).map((row) => {
            const coupon = one(row.coupons as { code: string; offer_id: string } | { code: string; offer_id: string }[] | null);
            return (
              <li key={row.id} className="border-t border-brand-deep/15 py-3">
                <p className="font-serif text-lg text-brand-deep">{titles.get(coupon?.offer_id ?? "") || "合作優惠"}</p>
                <p className="mt-1 text-brand-deep/60">
                  {coupon?.code} · {taipeiTime(row.redeemed_at)}
                </p>
              </li>
            );
          })}
          {!rows?.length ? <li className="text-brand-deep/55">還沒有核銷紀錄。</li> : null}
        </ul>
      </section>
      <section className="mt-10">
        <h2 className="font-serif text-xl text-brand-deep">領取紀錄</h2>
        <ul className="mt-4 text-sm">
          {(coupons ?? []).map((coupon) => (
            <li key={coupon.id} className="flex flex-wrap justify-between gap-2 border-t border-brand-deep/15 py-3">
              <span className="text-brand-deep">{titles.get(coupon.offer_id) || "合作優惠"}</span>
              <span className="text-brand-deep/60">
                {taipeiTime(coupon.claimed_at)} · {couponStatus[coupon.status] ?? coupon.status}
              </span>
            </li>
          ))}
          {!coupons?.length ? <li className="text-brand-deep/55">還沒有領取紀錄。</li> : null}
        </ul>
      </section>
    </div>
  );
}
