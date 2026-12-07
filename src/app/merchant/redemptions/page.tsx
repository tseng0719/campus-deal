"use client";

import { useLocale } from "@/lib/i18n/LocaleProvider";

export default function MerchantRedemptionsPage() {
  const { locale } = useLocale();
  const en = locale === "en";
  const rows = [
    ["CD-USED01", en ? "Weekend intercity ride" : "週末城際共乘", "2026-03-14 18:22"],
    ["CD-USED02", en ? "2nd latte half off" : "手沖拿鐵第二杯半價", "2026-03-13 13:05"],
  ];

  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">
        {en ? "Redemption history" : "核銷歷史紀錄"}
      </h1>
      <ul className="mt-8 space-y-4 text-sm">
        {rows.map(([code, title, time]) => (
          <li key={code} className="border-t border-brand-deep/15 pt-4">
            <p className="font-serif text-lg text-brand-deep">{title}</p>
            <p className="mt-1 text-brand-deep/60">
              {code} · {time}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
