import { MerchantRedeemForm } from "@/components/merchant/MerchantForms";
import { loadOwnMerchant } from "@/lib/data/deal-workflow";
import { getRequestLocale, tx } from "@/lib/i18n/server";

export default async function MerchantRedeemPage() {
  const locale = await getRequestLocale();
  const { merchant } = await loadOwnMerchant();
  return (
    <div className="max-w-md">
      <h1 className="font-serif text-3xl text-brand-deep">{tx(locale, "優惠核銷", "Redeem coupons")}</h1>
      <p className="mt-3 text-sm leading-7 text-brand-deep/65">
        {tx(
          locale,
          "輸入學生出示的核銷碼，確認優惠內容後再完成核銷。系統會阻擋重複核銷、過期券，以及不屬於本店的優惠券。",
          "Enter the code the student shows, confirm the offer, then redeem it. Duplicate, expired, and other shops’ coupons are blocked.",
        )}
      </p>
      {merchant?.status === "approved" ? (
        <MerchantRedeemForm />
      ) : (
        <p className="status-banner mt-6 text-sm">
          {tx(locale, "商家合作資格通過審核後，才能核銷優惠券。", "You can redeem coupons after the shop partnership is approved.")}
        </p>
      )}
    </div>
  );
}
