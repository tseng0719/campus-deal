import { createClient } from "@/lib/supabase/server";

export default async function MerchantRedemptionsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: merchant } = await supabase
    .from("merchants")
    .select("id")
    .eq("owner_id", user?.id ?? "")
    .maybeSingle();
  const { data: rows } = merchant
    ? await supabase
        .from("redemptions")
        .select("*, coupons(code, offers(title))")
        .eq("merchant_id", merchant.id)
        .order("id", { ascending: false })
    : { data: [] };

  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">核銷歷史紀錄</h1>
      <ul className="mt-8 space-y-4 text-sm">
        {(rows ?? []).map((row) => {
          const coupon = Array.isArray(row.coupons) ? row.coupons[0] : row.coupons;
          const offer = coupon && (Array.isArray(coupon.offers) ? coupon.offers[0] : coupon.offers);
          const time = row.redeemed_at || row.created_at || "";
          return (
            <li key={row.id} className="border-t border-brand-deep/15 pt-4">
              <p className="font-serif text-lg text-brand-deep">{offer?.title || "合作優惠"}</p>
              <p className="mt-1 text-brand-deep/60">
                {coupon?.code} {time ? `· ${String(time).slice(0, 16).replace("T", " ")}` : ""}
              </p>
            </li>
          );
        })}
        {!rows?.length ? <li className="text-brand-deep/55">還沒有核銷紀錄。</li> : null}
      </ul>
    </div>
  );
}
