import { MerchantRedeemForm } from "@/components/merchant/MerchantForms";

export default function MerchantRedeemPage() {
  return (
    <div className="max-w-md">
      <h1 className="font-serif text-3xl text-brand-deep">優惠核銷</h1>
      <p className="mt-3 text-sm leading-7 text-brand-deep/65">
        輸入學生出示的核銷碼。系統會阻擋重複核銷、過期券，以及不屬於本店的優惠券。
      </p>
      <MerchantRedeemForm />
    </div>
  );
}
