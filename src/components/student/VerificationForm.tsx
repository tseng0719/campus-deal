"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { submitStudentVerification } from "@/app/student/verification-actions";
import { notifyUnreadChanged } from "@/components/student/UnreadBadge";
import { Button } from "@/components/ui/Button";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { presentText } from "@/lib/i18n/to-english";
import { workflowError } from "@/lib/roles";
import type { StudentStatus } from "@/lib/student-status";

const verifyErrors: Record<string, string> = {
  "請先登入": "Please sign in",
  "只有學生可以提交身分驗證": "Only students can submit verification",
  "你已完成學生驗證": "Your student status is already verified",
  "請選擇學校": "Select a school",
  "請填寫學號": "Enter your student ID",
  "審核中不能更換學校，請等待審核結果": "You cannot change school while the application is in review",
  "證明圖片請使用 JPG、PNG 或 WebP": "Use a JPG, PNG, or WebP proof image",
  "證明圖片需小於 5MB": "The proof image must be under 5MB",
  "請上傳學生證或在學證明": "Upload a student ID or enrollment proof",
  "無法寫入驗證申請": "Could not save the verification request",
};

function showVerifyError(message: string, en: boolean) {
  if (!en) return message;
  return verifyErrors[message] ?? presentText("en", workflowError(message, true));
}

export function VerificationForm({
  universityId,
  schools,
  status,
  studentIdNumber,
  note,
  hasDocument,
}: {
  universityId: string;
  schools: { id: string; name: string }[];
  status: StudentStatus;
  studentIdNumber: string;
  note: string;
  hasDocument: boolean;
}) {
  const router = useRouter();
  const { locale } = useLocale();
  const en = locale === "en";
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  if (status === "verified") return null;

  return (
    <form
      className="mt-8 space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        setPending(true);
        setMessage("");
        void submitStudentVerification(formData).then((result) => {
          setPending(false);
          if (result.error) {
            setMessage(showVerifyError(result.error, en));
            return;
          }
          setMessage(en ? "Submitted. Please wait for admin review." : "已送出，請等待管理員審核。");
          notifyUnreadChanged();
          router.refresh();
        });
      }}
    >
      <label className="block text-sm">
        {en ? "School" : "學校"}
        {status === "pending" && universityId ? <input type="hidden" name="university_id" value={universityId} /> : null}
        <select
          name="university_id"
          required
          disabled={status === "pending" && Boolean(universityId)}
          defaultValue={universityId}
          className="field-input"
        >
          <option value="">{en ? "Select a school" : "請選擇"}</option>
          {schools.map((school) => (
            <option key={school.id} value={school.id}>
              {presentText(locale, school.name)}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm">
        {en ? "Student ID" : "學號"}
        <input
          name="student_id_number"
          required
          defaultValue={studentIdNumber}
          className="field-input"
        />
      </label>
      <label className="block text-sm">
        {en ? "Note" : "說明"}
        <textarea
          name="note"
          rows={3}
          defaultValue={note}
          className="field-input"
        />
      </label>
      <label className="block text-sm">
        {en ? "Student ID photo or enrollment proof" : "學生證或在學證明"}
        <input
          name="document"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          required={!hasDocument}
          className="mt-1.5 block w-full text-sm"
        />
        <span className="mt-1 block text-xs text-brand-deep/55">
          {en
            ? "Only you and the admins who review your school can see this document."
            : "證明文件不會公開，只有你本人與負責審核的管理員可以查看。"}
        </span>
        {hasDocument ? (
          <span className="mt-1 block text-xs text-brand-deep/55">
            {en ? "Leave empty to keep the current file." : "若不上傳新檔，會沿用目前的證明文件。"}
          </span>
        ) : null}
      </label>
      <Button type="submit" disabled={pending}>
        {pending
          ? en
            ? "Submitting…"
            : "送出中…"
          : status === "pending"
            ? en
              ? "Update application"
              : "更新申請"
            : status === "rejected"
              ? en
                ? "Resubmit"
                : "重新提交"
              : en
                ? "Submit for review"
                : "提交審核"}
      </Button>
      {message ? <p className="text-sm text-brand-deep/70">{message}</p> : null}
    </form>
  );
}
