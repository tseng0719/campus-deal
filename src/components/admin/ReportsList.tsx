"use client";

import { useLocale } from "@/lib/i18n/LocaleProvider";
import { presentText } from "@/lib/i18n/to-english";

export function ReportsList({
  reports,
}: {
  reports: {
    id: string;
    reason: string;
    status: string;
    createdAt: string;
    targetType: string;
    offerId: string;
  }[];
}) {
  const { locale } = useLocale();
  const en = locale === "en";

  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">
        {en ? "Reports" : "檢舉／錯誤回報管理"}
      </h1>
      <p className="mt-2 text-sm text-brand-deep/65">
        {en
          ? "Student reports about official offer information and other issues."
          : "包含學生回報的官方優惠資訊錯誤與其他檢舉。"}
      </p>
      <ul className="mt-8 space-y-4">
        {reports.length === 0 ? (
          <li className="text-sm text-brand-deep/60">
            {en ? "Nothing waiting right now." : "目前沒有待處理項目。"}
          </li>
        ) : (
          reports.map((report) => (
            <li key={report.id} className="border-t border-brand-deep/15 pt-3 text-sm">
              <p className="font-serif text-lg text-brand-deep">
                {presentText(locale, report.targetType)} · {presentText(locale, report.status)}
              </p>
              <p className="mt-1 text-brand-deep/70">{presentText(locale, report.reason)}</p>
              <p className="mt-1 text-xs text-brand-deep/45">
                {report.createdAt}
                {report.offerId ? ` · offer ${report.offerId.slice(0, 8)}` : ""}
              </p>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
