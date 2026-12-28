"use client";

import Link from "next/link";
import { useState } from "react";
import { requestSubmissionUpdate, withdrawStudentSubmission } from "@/app/student/member-actions";
import { primaryButton, secondaryButton } from "@/components/student/StudentUi";
import { ContentPhoto } from "@/components/ui/ContentPhoto";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { presentText } from "@/lib/i18n/to-english";
import { workflowError } from "@/lib/roles";
import { submissionLabel, submissionTone } from "@/lib/submission-status";

const actionErrors: Record<string, string> = {
  "請先以學生身分登入": "Sign in with a student account first",
  "只有學生帳號可以管理會員資料": "Only student accounts can manage this",
  "請先登入": "Please sign in",
  "找不到這則投稿": "Submission not found",
  "只有已通過或已撤回的投稿可以重新編輯": "Only approved or withdrawn submissions can be edited again",
  "請先在會員資料設定就讀學校，才能投稿校園資源": "Set your school in your profile before submitting a campus resource",
  "請從最新通過的版本提出更新": "Request an update from the latest approved version",
  "無法建立更新申請": "Could not create the update request",
};

function showActionError(message: string, en: boolean) {
  if (!en) return message;
  return actionErrors[message] ?? presentText("en", workflowError(message, true));
}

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
  titleEn,
  status,
  note,
  proofUrl,
  photoUrl = "",
  publicHref = "",
  justSent = false,
  campus = true,
  summary,
  reviews,
  canUpdate = false,
}: {
  id: string;
  title: string;
  titleEn?: string;
  status: string;
  note: string;
  proofUrl: string;
  photoUrl?: string;
  publicHref?: string;
  justSent?: boolean;
  campus?: boolean;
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
        [en ? "School" : "適用學校", presentText(locale, summary.schoolZh, summary.schoolEn)],
        [en ? "Category" : "資訊分類", presentText(locale, summary.categoryZh, summary.categoryEn)],
        [en ? "Provider" : "提供單位", presentText(locale, summary.provider)],
        [en ? "Content" : "內容", presentText(locale, summary.summary)],
        [en ? "Who can use it" : "適用對象", presentText(locale, summary.eligibility)],
        [en ? "Conditions" : "使用條件", presentText(locale, summary.conditions)],
        [en ? "How to use" : "使用方式", presentText(locale, summary.howTo)],
        [
          en ? "Period" : "期限",
          summary.openEnded
            ? en
              ? "No fixed end date"
              : "沒有固定期限"
            : [summary.startsOn, summary.endsOn].filter(Boolean).join(" – "),
        ],
        [en ? "Notes" : "補充說明", presentText(locale, summary.extra)],
      ].filter(([, value]) => value)
    : [];

  return (
    <div>
      <Link href="/student/submissions" className="text-sm text-brand-teal">
        ← {en ? "My submissions" : "回到我的投稿"}
      </Link>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <h1 className="magazine-title text-3xl">{presentText(locale, title, titleEn)}</h1>
        <span className={`page-chip ${submissionTone(status)}`}>{submissionLabel(status, en)}</span>
      </div>
      {justSent ? (
        <p className="status-banner status-banner-ok mt-4 text-sm" role="status">
          {campus
            ? en
              ? "Submitted. Your school admin will review this campus post."
              : "已送出。校級投稿會由學校管理員審核。"
            : en
              ? "Submitted. The super admin will review this nationwide post."
              : "已送出。全台投稿會由最高管理員審核。"}
        </p>
      ) : null}
      {note ? (
        <p className="status-banner mt-4 text-sm">
          {en ? "Review note: " : "審核說明："}
          {presentText(locale, note)}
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
            if (result.error) setMessage(showActionError(result.error, en));
          }}
          className="mt-3 flex flex-wrap items-center gap-3 rounded-2xl bg-brand-peach/25 px-4 py-3 text-sm"
        >
          <input type="hidden" name="id" value={id} />
          <span>{en ? "Withdraw this submission? You can copy it into a new draft later." : "確定要撤回嗎？之後可以複製成新草稿再編輯。"}</span>
          <button type="submit" className="font-semibold text-brand-coral">
            {en ? "Yes, withdraw" : "確定撤回"}
          </button>
          <button type="button" onClick={() => setConfirming(false)} className="text-brand-muted">
            {en ? "Cancel" : "取消"}
          </button>
        </form>
      ) : null}
      <ContentPhoto src={photoUrl} alt={presentText(locale, title, titleEn)} className="mt-6 aspect-[16/9] w-full max-w-md rounded-2xl" sizes="448px" />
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
      {(status === "approved" && canUpdate) || status === "withdrawn" ? (
        <form
          action={async (formData) => {
            const result = await requestSubmissionUpdate(formData);
            if (result?.error) setMessage(showActionError(result.error, en));
          }}
          className="mt-5"
        >
          <input type="hidden" name="id" value={id} />
          <p className="text-sm text-brand-deep/60">
            {status === "withdrawn"
              ? en
                ? "Copy this submission into a new draft to edit and resubmit it."
                : "可以把這則投稿複製成新草稿，修改後重新送審。"
              : en
                ? "Edit this information in a new draft. Changes go public after review."
                : "修改內容或照片會建立一份更新草稿，審核通過後才會公開。"}
          </p>
          <button type="submit" className={`${publicHref ? secondaryButton : primaryButton} mt-3`}>
            {status === "withdrawn" ? (en ? "Edit again" : "重新編輯") : en ? "Edit and request an update" : "編輯並提出更新"}
          </button>
        </form>
      ) : null}
      {message ? <p className="mt-3 text-sm text-brand-coral">{presentText(locale, message)}</p> : null}
      {reviews.length ? (
        <section className="mt-6">
          <h2 className="font-serif text-lg text-brand-deep">{en ? "Review history" : "審核紀錄"}</h2>
          <ul className="mt-2 space-y-2 text-sm">
            {reviews.map((review) => (
              <li key={review.id} className="border-t border-brand-deep/10 pt-2">
                <span className="text-brand-deep/50">{review.createdAt}</span> · {submissionLabel(review.decision, en)}
                {review.note ? <span> — {presentText(locale, review.note)}</span> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
