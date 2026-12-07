"use client";

import { Button } from "@/components/ui/Button";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export default function MerchantProfilePage() {
  const { locale } = useLocale();
  const en = locale === "en";

  return (
    <div className="max-w-lg">
      <h1 className="font-serif text-3xl text-brand-deep">
        {en ? "Shop profile" : "商家資料管理"}
      </h1>
      <form className="mt-8 space-y-4">
        <label className="block text-sm">
          {en ? "Shop name" : "商家名稱"}
          <input
            defaultValue={en ? "Bean Corner" : "豆隅咖啡"}
            className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5"
          />
        </label>
        <label className="block text-sm">
          {en ? "Address" : "地址"}
          <input
            defaultValue={
              en
                ? "No. 8, Ln. 240, Sec. 3, Roosevelt Rd., Da’an Dist., Taipei"
                : "台北市大安區羅斯福路三段 240 巷 8 號"
            }
            className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5"
          />
        </label>
        <label className="block text-sm">
          {en ? "About" : "簡介"}
          <textarea
            rows={4}
            defaultValue={
              en
                ? "Pour-over coffee and light bites near campus"
                : "校園旁的手沖咖啡與輕食空間"
            }
            className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5"
          />
        </label>
        <Button type="submit">{en ? "Save" : "儲存"}</Button>
      </form>
    </div>
  );
}
