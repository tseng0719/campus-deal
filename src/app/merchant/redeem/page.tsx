import { Button } from "@/components/ui/Button";

export default function MerchantRedeemPage() {
  return (
    <div className="max-w-md">
      <h1 className="font-serif text-3xl text-brand-deep">優惠核銷</h1>
      <p className="mt-3 text-sm leading-7 text-brand-deep/65">
        輸入學生出示的核銷碼完成核銷。系統將防止重複核銷與超額使用（第三階段以資料庫函數實作）。
      </p>
      <form className="mt-8 space-y-4">
        <label className="block text-sm">
          核銷碼
          <input
            placeholder="例如 CD-8F2K9A"
            className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5 tracking-widest"
          />
        </label>
        <Button type="submit" className="w-full">
          確認核銷
        </Button>
      </form>
    </div>
  );
}
