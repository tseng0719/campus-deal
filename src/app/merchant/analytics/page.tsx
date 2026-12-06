import { StatBlock } from "@/components/layout/PortalNav";

export default function MerchantAnalyticsPage() {
  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">優惠成效分析</h1>
      <div className="mt-8 grid gap-6 sm:grid-cols-3">
        <StatBlock label="總領取數" value="412" />
        <StatBlock label="總核銷數" value="255" />
        <StatBlock label="平均核銷率" value="62%" />
      </div>
      <p className="mt-8 text-sm text-brand-deep/65">
        Nice-to-have 進階圖表將於後續版本擴充；目前先提供基礎統計面板。
      </p>
    </div>
  );
}
