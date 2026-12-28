"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { submitStudentVerification } from "@/app/student/verification-actions";
import { notifyUnreadChanged } from "@/components/student/UnreadBadge";
import { Button } from "@/components/ui/Button";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import type { StudentStatus } from "@/lib/student-status";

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
            setMessage(result.error);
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
              {school.name}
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
