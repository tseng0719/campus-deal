"use client";

import Link from "next/link";
import { useLocale } from "@/lib/i18n/LocaleProvider";

const labels: Record<string, { zh: string; en: string }> = {
  draft: { zh: "草稿", en: "Draft" },
  pending: { zh: "待審核", en: "Pending" },
  approved: { zh: "審核通過", en: "Approved" },
  revision_required: { zh: "待補充資料", en: "Revision required" },
  rejected: { zh: "審核未通過", en: "Rejected" },
  withdrawn: { zh: "已撤回", en: "Withdrawn" },
};

export function SubmissionList({
  rows,
}: {
  rows: { id: string; name: string; status: string; createdAt: string; note: string }[];
}) {
  const { locale } = useLocale();
  const en = locale === "en";

  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">{en ? "My submissions" : "我的投稿"}</h1>
      <p className="mt-2 text-sm text-brand-deep/60">
        {en ? "Only you can see submissions that are not approved." : "尚未通過的投稿只有你自己看得到。"}
      </p>
      <ul className="mt-8 space-y-3">
        {rows.map((row) => (
          <li key={row.id} className="border-b border-brand-deep/8 py-4">
            <Link href={`/student/submissions/${row.id}`} className="font-serif text-lg hover:text-brand-teal">
              {row.name}
            </Link>
            <p className="mt-2 text-sm text-brand-muted">
              {row.createdAt}
              <span className="page-chip ml-2 bg-brand-mint text-brand-deep">
                {en ? labels[row.status]?.en : labels[row.status]?.zh || row.status}
              </span>
            </p>
            {row.note ? <p className="mt-1 text-sm text-brand-ink">{row.note}</p> : null}
          </li>
        ))}
        {!rows.length ? (
          <li className="py-8 text-center text-sm text-brand-muted">{en ? "No submissions yet." : "還沒有投稿。"}</li>
        ) : null}
      </ul>
    </div>
  );
}
