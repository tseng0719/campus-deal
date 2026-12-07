"use client";

import { useLocale } from "@/lib/i18n/LocaleProvider";

export default function AdminAuditLogsPage() {
  const { locale } = useLocale();
  const en = locale === "en";
  const rows = en
    ? [
        "2026-03-15 10:22 · Approved merchant “Hinata Select”",
        "2026-03-15 09:48 · Approved student verification for Yu",
        "2026-03-14 21:05 · Published “Spring pieces, 20% off for students”",
      ]
    : [
        "2026-03-15 10:22 · 核准商家「日向選物店」",
        "2026-03-15 09:48 · 通過學生驗證「小榆」",
        "2026-03-14 21:05 · 上架優惠「春季單品學生 8 折」",
      ];

  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">
        {en ? "Audit log" : "系統管理紀錄"}
      </h1>
      <ul className="mt-8 space-y-3 text-sm text-brand-deep/75">
        {rows.map((row) => (
          <li key={row} className="border-t border-brand-deep/15 pt-3">
            {row}
          </li>
        ))}
      </ul>
    </div>
  );
}
