import { loadOwnMerchant, one, taipeiTime } from "@/lib/data/deal-workflow";
import { offerEnglishTitle } from "@/lib/i18n/localize";
import { getRequestLocale, tx } from "@/lib/i18n/server";
import { presentText } from "@/lib/i18n/to-english";

const couponStatus: Record<string, [string, string]> = {
  claimed: ["未使用", "Unused"],
  used: ["已核銷", "Redeemed"],
  expired: ["已過期", "Expired"],
  cancelled: ["已取消", "Cancelled"],
};

export default async function MerchantRedemptionsPage() {
  const locale = await getRequestLocale();
  const en = locale === "en";
  const { supabase, merchant } = await loadOwnMerchant();
  const { data: offers } = merchant
    ? await supabase.from("offers").select("id, title, title_en, slug").eq("merchant_id", merchant.id)
    : { data: [] };
  const titles = new Map((offers ?? []).map((offer) => [offer.id, { title: offer.title, titleEn: offerEnglishTitle(offer.slug, offer.title_en) }]));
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

  const offerTitle = (id: string | undefined) =>
    presentText(locale, titles.get(id ?? "")?.title || "", titles.get(id ?? "")?.titleEn) || tx(locale, "合作優惠", "Partner offer");

  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">{tx(locale, "領取與核銷紀錄", "Claims and redemptions")}</h1>
      <section className="mt-8">
        <h2 className="font-serif text-xl text-brand-deep">{tx(locale, "核銷紀錄", "Redemptions")}</h2>
        <ul className="mt-4 text-sm">
          {(rows ?? []).map((row) => {
            const coupon = one(row.coupons as { code: string; offer_id: string } | { code: string; offer_id: string }[] | null);
            return (
              <li key={row.id} className="border-t border-brand-deep/15 py-3">
                <p className="font-serif text-lg text-brand-deep">{offerTitle(coupon?.offer_id)}</p>
                <p className="mt-1 text-brand-deep/60">
                  {coupon?.code} · {taipeiTime(row.redeemed_at)}
                </p>
              </li>
            );
          })}
          {!rows?.length ? <li className="text-brand-deep/55">{tx(locale, "還沒有核銷紀錄。", "No redemptions yet.")}</li> : null}
        </ul>
      </section>
      <section className="mt-10">
        <h2 className="font-serif text-xl text-brand-deep">{tx(locale, "領取紀錄", "Claims")}</h2>
        <ul className="mt-4 text-sm">
          {(coupons ?? []).map((coupon) => (
            <li key={coupon.id} className="flex flex-wrap justify-between gap-2 border-t border-brand-deep/15 py-3">
              <span className="text-brand-deep">{offerTitle(coupon.offer_id)}</span>
              <span className="text-brand-deep/60">
                {taipeiTime(coupon.claimed_at)} · {(couponStatus[coupon.status] ?? [coupon.status, coupon.status])[en ? 1 : 0]}
              </span>
            </li>
          ))}
          {!coupons?.length ? <li className="text-brand-deep/55">{tx(locale, "還沒有領取紀錄。", "No claims yet.")}</li> : null}
        </ul>
      </section>
    </div>
  );
}
