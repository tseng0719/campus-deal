"use client";

import Link from "next/link";
import { EmptyState, StudentHeading } from "@/components/student/StudentUi";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { presentText } from "@/lib/i18n/to-english";

const statusLabels: Record<string, { zh: string; en: string }> = {
  pending: { zh: "待處理", en: "Pending" },
  open: { zh: "待處理", en: "Pending" },
  in_review: { zh: "處理中", en: "In review" },
  reviewing: { zh: "處理中", en: "In review" },
  resolved: { zh: "已解決", en: "Resolved" },
  confirmed: { zh: "已解決", en: "Resolved" },
  dismissed: { zh: "回報不成立", en: "Dismissed" },
};

const reasonLabels: Record<string, { zh: string; en: string }> = {
  expired: { zh: "優惠已過期", en: "Expired" },
  incorrect: { zh: "資訊內容錯誤", en: "Incorrect information" },
  link: { zh: "官方連結失效", en: "Official link is broken" },
  conditions: { zh: "使用條件不符", en: "Conditions do not match" },
  duplicate: { zh: "重複資訊", en: "Duplicate" },
  other: { zh: "其他問題", en: "Something else" },
};

export function MyReports({
  rows,
}: {
  rows: {
    id: string;
    title: string;
    titleEn?: string;
    href: string;
    reason: string;
    detail: string;
    status: string;
    note: string;
    createdAt: string;
  }[];
}) {
  const { locale } = useLocale();
  const en = locale === "en";
  const pick = (map: Record<string, { zh: string; en: string }>, key: string) =>
    (en ? map[key]?.en : map[key]?.zh) || presentText(locale, key);

  return (
    <div>
      <StudentHeading
        title={en ? "My reports" : "我的回報"}
        description={en ? "Report issues from any offer or campus page." : "可在優惠或校園資源頁面回報問題。"}
      />
      {rows.length ? (
        <ul className="mt-4">
          {rows.map((row) => {
            const title = presentText(locale, row.title, row.titleEn);
            return (
            <li key={row.id} className="border-b border-brand-deep/8 py-4 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                {row.href ? (
                  <Link href={row.href} className="font-serif text-lg text-brand-deep hover:text-brand-teal">
                    {title}
                  </Link>
                ) : (
                  <p className="font-serif text-lg text-brand-deep">{title}</p>
                )}
                <span className="page-chip bg-brand-butter text-brand-deep">{pick(statusLabels, row.status)}</span>
              </div>
              <p className="mt-1 text-brand-muted">
                {pick(reasonLabels, row.reason)} · {row.createdAt}
              </p>
              {row.detail ? <p className="mt-1 text-brand-ink">{presentText(locale, row.detail)}</p> : null}
              {row.note ? (
                <p className="mt-2 rounded-xl bg-brand-sage/15 px-3 py-2 text-brand-ink">
                  {en ? "Reply: " : "處理回覆："}
                  {presentText(locale, row.note)}
                </p>
              ) : null}
            </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState text={en ? "No reports yet." : "還沒有回報。"} />
      )}
    </div>
  );
}
