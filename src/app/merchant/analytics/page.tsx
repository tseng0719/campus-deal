"use client";

import { StatBlock } from "@/components/layout/PortalNav";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export default function MerchantAnalyticsPage() {
  const { locale } = useLocale();
  const en = locale === "en";

  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">
        {en ? "Offer analytics" : "優惠成效分析"}
      </h1>
      <div className="mt-8 grid gap-6 sm:grid-cols-3">
        <StatBlock label={en ? "Total claims" : "總領取數"} value="412" />
        <StatBlock label={en ? "Total redemptions" : "總核銷數"} value="255" />
        <StatBlock label={en ? "Average redemption rate" : "平均核銷率"} value="62%" />
      </div>
      <p className="mt-8 text-sm text-brand-deep/65">
        {en
          ? "Charts can come later. This panel shows the basic counts for now."
          : "Nice-to-have 進階圖表將於後續版本擴充；目前先提供基礎統計面板。"}
      </p>
    </div>
  );
}
