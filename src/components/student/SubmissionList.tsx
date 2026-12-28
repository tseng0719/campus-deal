"use client";

import Link from "next/link";
import { useState } from "react";
import { EmptyState, FilterChips, primaryButton, StudentHeading } from "@/components/student/StudentUi";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { presentText } from "@/lib/i18n/to-english";
import { submissionLabel, submissionTone } from "@/lib/submission-status";

type Filter = "all" | "action" | "pending" | "approved" | "closed";

function groupOf(status: string): Exclude<Filter, "all"> {
  if (status === "draft" || status === "revision_required") return "action";
  if (status === "pending") return "pending";
  if (status === "approved") return "approved";
  return "closed";
}

export function SubmissionList({
  rows,
}: {
  rows: { id: string; name: string; nameEn?: string; provider: string; status: string; createdAt: string; note: string }[];
}) {
  const { locale } = useLocale();
  const en = locale === "en";
  const [filter, setFilter] = useState<Filter>("all");
  const count = (group: Filter) => rows.filter((row) => groupOf(row.status) === group).length;
  const visible = filter === "all" ? rows : rows.filter((row) => groupOf(row.status) === filter);

  return (
    <div>
      <StudentHeading
        title={en ? "My submissions" : "我的投稿"}
        description={en ? "Submissions stay private until approved." : "投稿通過審核後才會公開。"}
        action={
          rows.length ? (
            <Link href="/student/share" className={primaryButton}>
              {en ? "New submission" : "新增投稿"}
            </Link>
          ) : null
        }
      />
      {rows.length ? (
        <FilterChips
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: en ? "All" : "全部", count: rows.length },
            { value: "action", label: en ? "To finish" : "待處理", count: count("action") },
            { value: "pending", label: en ? "In review" : "審核中", count: count("pending") },
            { value: "approved", label: en ? "Approved" : "已通過", count: count("approved") },
            { value: "closed", label: en ? "Closed" : "未通過／撤回", count: count("closed") },
          ]}
        />
      ) : null}
      {visible.length ? (
        <ul className="mt-4">
          {visible.map((row) => (
            <li key={row.id} className="border-b border-brand-deep/8">
              <Link href={`/student/submissions/${row.id}`} className="group block py-4">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="font-serif text-lg text-brand-deep group-hover:text-brand-teal">{presentText(locale, row.name, row.nameEn)}</span>
                  <span className={`page-chip ${submissionTone(row.status)}`}>{submissionLabel(row.status, en)}</span>
                </span>
                <span className="mt-1 block text-sm text-brand-muted">
                  {[presentText(locale, row.provider), row.createdAt].filter(Boolean).join(" · ")}
                </span>
                {row.note ? <span className="mt-1 block text-sm text-brand-ink">{presentText(locale, row.note)}</span> : null}
              </Link>
            </li>
          ))}
        </ul>
      ) : rows.length ? (
        <EmptyState text={en ? "No submissions in this view." : "這個分類沒有投稿。"} />
      ) : (
        <EmptyState
          text={en ? "No submissions yet." : "還沒有投稿。"}
          href="/student/share"
          action={en ? "Share a benefit" : "分享第一則福利"}
        />
      )}
    </div>
  );
}
