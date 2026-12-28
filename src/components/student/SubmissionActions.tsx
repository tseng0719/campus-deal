"use client";

import Link from "next/link";
import { useState } from "react";
import { requestSubmissionUpdate, withdrawStudentSubmission } from "@/app/student/member-actions";
import { primaryButton, secondaryButton } from "@/components/student/StudentUi";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { submissionLabel, submissionTone } from "@/lib/submission-status";

type Summary = {
  scope: "campus" | "nationwide";
  schoolZh: string;
  schoolEn: string;
  categoryZh: string;
  categoryEn: string;
  provider: string;
  summary: string;
  eligibility: string;
  conditions: string;
  howTo: string;
  sourceUrl: string;
  startsOn: string;
  endsOn: string;
  openEnded: boolean;
  extra: string;
};

export function SubmissionActions({
  id,
  title,
  status,
  note,
  proofUrl,
  publicHref = "",
  justSent = false,
  summary,
  reviews,
  canUpdate = false,
}: {
  id: string;
  title: string;
  status: string;
  note: string;
  proofUrl: string;
  publicHref?: string;
  justSent?: boolean;
  summary?: Summary | null;
  reviews: { id: string; decision: string; note: string; createdAt: string }[];
  canUpdate?: boolean;
}) {
  const { locale } = useLocale();
  const en = locale === "en";
  const [message, setMessage] = useState("");
  const [confirming, setConfirming] = useState(false);
  const withdrawable = ["draft", "pending", "revision_required", "rejected"].includes(status);

  const details = summary
    ? [
        [en ? "Type" : "資訊類型", summary.scope === "campus" ? (en ? "Campus resource" : "校園專屬資源") : en ? "Nationwide offer" : "全台優惠"],
        [en ? "School" : "適用學校", en ? summary.schoolEn || summary.schoolZh : summary.schoolZh],
        [en ? "Category" : "資訊分類", en ? summary.categoryEn || summary.categoryZh : summary.categoryZh],
        [en ? "Provider" : "提供單位", summary.provider],
        [en ? "Content" : "內容", summary.summary],
        [en ? "Who can use it" : "適用對象", summary.eligibility],
        [en ? "Conditions" : "使用條件", summary.conditions],
        [en ? "How to use" : "使用方式", summary.howTo],
        [
          en ? "Period" : "期限",
          summary.openEnded
            ? en
              ? "No fixed end date"
              : "沒有固定期限"
            : [summary.startsOn, summary.endsOn].filter(Boolean).join(" – "),
        ],
        [en ? "Notes" : "補充說明", summary.extra],
      ].filter(([, value]) => value)
    : [];

  return (
    <div>
      <Link href="/student/submissions" className="text-sm text-brand-teal">
        ← {en ? "My submissions" : "回到我的投稿"}
      </Link>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <h1 className="magazine-title text-3xl">{title}</h1>
        <span className={`page-chip ${submissionTone(status)}`}>{submissionLabel(status, en)}</span>
      </div>
      {justSent ? (
        <p className="status-banner status-banner-ok mt-4 text-sm" role="status">
          {en ? "Submitted. It goes public after admin approval." : "已送出。管理員審核通過後才會公開。"}
        </p>
      ) : null}
      {note ? (
        <p className="status-banner mt-4 text-sm">
          {en ? "Review note: " : "審核說明："}
          {note}
        </p>
      ) : null}
      <div className="mt-4 flex flex-wrap items-center gap-4 text-sm">
        {publicHref ? (
          <Link href={publicHref} className="text-brand-teal">
            {en ? "View public page →" : "查看公開頁面 →"}
          </Link>
        ) : null}
        {proofUrl ? (
          <a href={proofUrl} className="text-brand-teal" target="_blank" rel="noreferrer">
            {en ? "View proof" : "查看證明圖片"}
          </a>
        ) : null}
        {withdrawable && !confirming ? (
          <button type="button" onClick={() => setConfirming(true)} className="text-brand-muted underline">
            {en ? "Withdraw" : "撤回投稿"}
          </button>
        ) : null}
      </div>
      {withdrawable && confirming ? (
        <form
          action={async (formData) => {
            const result = await withdrawStudentSubmission(formData);
            setConfirming(false);
            if (result.error) setMessage(result.error);
          }}
          className="mt-3 flex flex-wrap items-center gap-3 rounded-2xl bg-brand-peach/25 px-4 py-3 text-sm"
        >
          <input type="hidden" name="id" value={id} />
          <span>{en ? "Withdrawn submissions can't be edited again." : "撤回後將無法再編輯，確定要撤回嗎？"}</span>
          <button type="submit" className="font-semibold text-brand-coral">
            {en ? "Yes, withdraw" : "確定撤回"}
          </button>
          <button type="button" onClick={() => setConfirming(false)} className="text-brand-muted">
            {en ? "Cancel" : "取消"}
          </button>
        </form>
      ) : null}
      {summary ? (
        <dl className="mt-6 grid gap-3 rounded-2xl bg-brand-surface/70 p-5 text-sm">
          {details.map(([label, value]) => (
            <div key={label} className="grid gap-1 sm:grid-cols-[7rem_1fr]">
              <dt className="text-brand-muted">{label}</dt>
              <dd className="whitespace-pre-line text-brand-ink">{value}</dd>
            </div>
          ))}
          {/^https?:\/\//i.test(summary.sourceUrl) ? (
            <div className="grid gap-1 sm:grid-cols-[7rem_1fr]">
              <dt className="text-brand-muted">{en ? "Source" : "官方來源"}</dt>
              <dd className="break-all">
                <a href={summary.sourceUrl} target="_blank" rel="noreferrer" className="text-brand-teal">
                  {summary.sourceUrl}
                </a>
              </dd>
            </div>
          ) : null}
        </dl>
      ) : null}
      {status === "approved" && canUpdate ? (
        <form
          action={async (formData) => {
            const result = await requestSubmissionUpdate(formData);
            if (result?.error) setMessage(result.error);
          }}
          className="mt-5"
        >
          <input type="hidden" name="id" value={id} />
          <p className="text-sm text-brand-deep/60">
            {en
              ? "Approved information cannot be edited directly. Request an update and it will be reviewed again."
              : "已公開的內容不能直接修改。請提出更新申請，再交由管理員審核。"}
          </p>
          <button type="submit" className={`${publicHref ? secondaryButton : primaryButton} mt-3`}>
            {en ? "Request an update" : "提出更新申請"}
          </button>
        </form>
      ) : null}
      {message ? <p className="mt-3 text-sm text-brand-coral">{message}</p> : null}
      {reviews.length ? (
        <section className="mt-6">
          <h2 className="font-serif text-lg text-brand-deep">{en ? "Review history" : "審核紀錄"}</h2>
          <ul className="mt-2 space-y-2 text-sm">
            {reviews.map((review) => (
              <li key={review.id} className="border-t border-brand-deep/10 pt-2">
                <span className="text-brand-deep/50">{review.createdAt}</span> · {submissionLabel(review.decision, en)}
                {review.note ? <span> — {review.note}</span> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
