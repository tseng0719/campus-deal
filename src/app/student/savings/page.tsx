"use client";

import { StatBlock } from "@/components/layout/PortalNav";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export default function StudentSavingsPage() {
  const { locale } = useLocale();
  const en = locale === "en";

  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">
        {en ? "Savings" : "省錢紀錄"}
      </h1>
      <div className="mt-8 grid gap-6 sm:grid-cols-3">
        <StatBlock label={en ? "Total saved" : "累計節省"} value="$1,280" />
        <StatBlock label={en ? "Saved this month" : "本月節省"} value="$240" />
        <StatBlock label={en ? "Redemptions" : "核銷次數"} value="11" />
      </div>
      <p className="mt-8 text-sm leading-7 text-brand-deep/65">
        {en
          ? "Amounts are estimates from listed discounts and redemption records. Live totals will replace this sample later."
          : "金額依優惠標示折扣與核銷紀錄估算，第三階段串接資料庫後將改為即時統計。"}
      </p>
    </div>
  );
}
