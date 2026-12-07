"use client";

import { StatBlock } from "@/components/layout/PortalNav";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export default function MerchantDashboardPage() {
  const { locale } = useLocale();
  const en = locale === "en";

  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">
        {en ? "Merchant dashboard" : "商家 Dashboard"}
      </h1>
      <p className="mt-2 text-sm text-brand-deep/65">
        {en ? "Review status:" : "審核狀態："}
        <span className="ml-2 bg-brand-mint/70 px-2 py-0.5">
          {en ? "Approved (sample)" : "已通過（範例）"}
        </span>
      </p>
      <div className="mt-8 grid gap-6 sm:grid-cols-3">
        <StatBlock label={en ? "Live offers" : "進行中優惠"} value="3" />
        <StatBlock label={en ? "Claims this month" : "本月領取數"} value="128" />
        <StatBlock label={en ? "Redemption rate" : "核銷率"} value="62%" />
      </div>
    </div>
  );
}
