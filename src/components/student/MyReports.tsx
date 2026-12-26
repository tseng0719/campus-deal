"use client";

import { useLocale } from "@/lib/i18n/LocaleProvider";

const statusLabels: Record<string, { zh: string; en: string }> = {
  pending: { zh: "待處理", en: "Pending" },
  open: { zh: "待處理", en: "Pending" },
  in_review: { zh: "處理中", en: "In review" },
  reviewing: { zh: "處理中", en: "In review" },
  resolved: { zh: "已解決", en: "Resolved" },
  confirmed: { zh: "已解決", en: "Resolved" },
  dismissed: { zh: "回報不成立", en: "Dismissed" },
};

export function MyReports({
  rows,
}: {
  rows: { id: string; title: string; reason: string; status: string; note: string; createdAt: string }[];
}) {
  const { locale } = useLocale();
  const en = locale === "en";
  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">{en ? "My reports" : "我的回報"}</h1>
      <ul className="mt-8 space-y-3">
        {rows.map((row) => (
          <li key={row.id} className="border-b border-brand-deep/8 py-4 text-sm">
            <p className="font-serif text-lg">{row.title}</p>
            <p className="mt-1 text-brand-muted">
              {row.createdAt} · {row.reason}
              <span className="page-chip ml-2 bg-brand-butter text-brand-deep">
                {en ? statusLabels[row.status]?.en : statusLabels[row.status]?.zh || row.status}
              </span>
            </p>
            {row.note ? <p className="mt-1 text-brand-ink">{row.note}</p> : null}
          </li>
        ))}
        {!rows.length ? <li className="py-8 text-center text-sm text-brand-muted">{en ? "No reports yet." : "還沒有回報。"}</li> : null}
      </ul>
    </div>
  );
}
