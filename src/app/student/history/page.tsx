"use client";

import { useLocale } from "@/lib/i18n/LocaleProvider";

export default function StudentHistoryPage() {
  const { locale } = useLocale();
  const en = locale === "en";
  const rows = en
    ? [
        ["Weekend intercity ride, NT$80 off", "2026-03-14 · Redeemed · Saved $80"],
        ["Seasonal dessert member day, 10% off", "2026-03-10 · Redeemed · Saved $18"],
      ]
    : [
        ["週末城際共乘折 $80", "2026-03-14 · 已核銷 · 節省 $80"],
        ["季節甜點會員日 9 折", "2026-03-10 · 已核銷 · 節省 $18"],
      ];

  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">
        {en ? "Redemption history" : "優惠使用紀錄"}
      </h1>
      <ul className="mt-8 space-y-4 text-sm">
        {rows.map(([title, meta]) => (
          <li key={title} className="border-t border-brand-deep/15 pt-4">
            <p className="font-serif text-lg text-brand-deep">{title}</p>
            <p className="mt-1 text-brand-deep/60">{meta}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
