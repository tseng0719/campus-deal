"use client";

import { StatBlock } from "@/components/layout/PortalNav";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export default function AdminDashboardPage() {
  const { locale } = useLocale();
  const en = locale === "en";

  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">
        {en ? "Platform dashboard" : "平台 Dashboard"}
      </h1>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatBlock label={en ? "Students" : "學生會員"} value="1,284" />
        <StatBlock label={en ? "Verifications pending" : "待審驗證"} value="17" />
        <StatBlock label={en ? "Merchants pending" : "待審商家"} value="5" />
        <StatBlock label={en ? "Offers pending" : "待審優惠"} value="9" />
      </div>
    </div>
  );
}
