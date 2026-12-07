"use client";

import { useState } from "react";
import { requestSubmissionUpdate, withdrawStudentSubmission } from "@/app/student/member-actions";
import { useLocale } from "@/lib/i18n/LocaleProvider";

const labels: Record<string, { zh: string; en: string }> = {
  draft: { zh: "草稿", en: "Draft" },
  pending: { zh: "待審核", en: "Pending" },
  approved: { zh: "審核通過", en: "Approved" },
  revision_required: { zh: "待補充資料", en: "Revision required" },
  rejected: { zh: "審核未通過", en: "Rejected" },
  withdrawn: { zh: "已撤回", en: "Withdrawn" },
};

export function SubmissionActions({
  id,
  status,
  note,
  proofUrl,
  reviews,
  canUpdate = false,
}: {
  id: string;
  status: string;
  note: string;
  proofUrl: string;
  reviews: { id: string; decision: string; note: string; createdAt: string }[];
  canUpdate?: boolean;
}) {
  const { locale } = useLocale();
  const en = locale === "en";
  const [message, setMessage] = useState("");

  return (
    <div className="mt-4">
      <p className="text-sm text-brand-deep/60">
        {en ? "Status" : "審核狀態"}：{en ? labels[status]?.en : labels[status]?.zh || status}
      </p>
      {note ? <p className="mt-2 text-sm text-brand-deep/75">{note}</p> : null}
      {proofUrl ? (
        <a href={proofUrl} className="mt-3 inline-block text-sm text-brand-teal" target="_blank" rel="noreferrer">
          {en ? "View proof" : "查看證明圖片"}
        </a>
      ) : null}
      {status === "pending" ? (
        <form
          action={async (formData) => {
            const result = await withdrawStudentSubmission(formData);
            if (result.error) setMessage(result.error);
          }}
          className="mt-4"
        >
          <input type="hidden" name="id" value={id} />
          <button type="submit" className="text-sm underline">
            {en ? "Withdraw" : "撤回投稿"}
          </button>
        </form>
      ) : null}
      {status === "approved" && canUpdate ? (
        <form
          action={async (formData) => {
            const result = await requestSubmissionUpdate(formData);
            if (result?.error) setMessage(result.error);
          }}
          className="mt-4"
        >
          <input type="hidden" name="id" value={id} />
          <p className="text-sm text-brand-deep/60">
            {en
              ? "Approved information cannot be edited directly. Request an update and it will be reviewed again."
              : "已公開的內容不能直接修改。請提出更新申請，再交由管理員審核。"}
          </p>
          <button type="submit" className="mt-2 bg-brand-teal px-4 py-2 text-sm text-white">
            {en ? "Request an update" : "提出更新申請"}
          </button>
        </form>
      ) : null}
      {message ? <p className="mt-3 text-sm">{message}</p> : null}
      {reviews.length ? (
        <ul className="mt-6 space-y-2 text-sm">
          {reviews.map((review) => (
            <li key={review.id} className="border-t border-brand-deep/10 pt-2">
              <span className="text-brand-deep/50">{review.createdAt}</span> · {review.decision}
              {review.note ? <span> — {review.note}</span> : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
