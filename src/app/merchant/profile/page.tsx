import { Button } from "@/components/ui/Button";

export default function MerchantProfilePage() {
  return (
    <div className="max-w-lg">
      <h1 className="font-serif text-3xl text-brand-deep">商家資料管理</h1>
      <form className="mt-8 space-y-4">
        <label className="block text-sm">
          商家名稱
          <input
            defaultValue="豆隅咖啡"
            className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5"
          />
        </label>
        <label className="block text-sm">
          地址
          <input
            defaultValue="台北市大安區羅斯福路三段 240 巷 8 號"
            className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5"
          />
        </label>
        <label className="block text-sm">
          簡介
          <textarea
            rows={4}
            defaultValue="校園旁的手沖咖啡與輕食空間"
            className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5"
          />
        </label>
        <Button type="submit">儲存</Button>
      </form>
    </div>
  );
}
