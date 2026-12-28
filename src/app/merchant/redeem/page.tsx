import { MerchantRedeemForm } from "@/components/merchant/MerchantForms";
import { loadOwnMerchant } from "@/lib/data/deal-workflow";

export default async function MerchantRedeemPage() {
  const { merchant } = await loadOwnMerchant();
  return (
    <div className="max-w-md">
      <h1 className="font-serif text-3xl text-brand-deep">優惠核銷</h1>
      <p className="mt-3 text-sm leading-7 text-brand-deep/65">
        輸入學生出示的核銷碼，確認優惠內容後再完成核銷。系統會阻擋重複核銷、過期券，以及不屬於本店的優惠券。
      </p>
      {merchant?.status === "approved" ? (
        <MerchantRedeemForm />
      ) : (
        <p className="status-banner mt-6 text-sm">商家合作資格通過審核後，才能核銷優惠券。</p>
      )}
    </div>
  );
}
