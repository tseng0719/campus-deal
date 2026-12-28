"use client";

import Link from "next/link";
import { StudentHeading } from "@/components/student/StudentUi";
import { VerificationForm } from "@/components/student/VerificationForm";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { presentText } from "@/lib/i18n/to-english";
import { studentFacingHint, studentFacingLabel, type StudentStatus } from "@/lib/student-status";

export function VerificationPanel({
  status,
  awaitingSync = false,
  canClaim,
  reviewNote,
  submittedAt,
  proofUrl,
  universityId,
  schools,
  studentIdNumber,
  note,
  hasDocument,
}: {
  status: StudentStatus;
  awaitingSync?: boolean;
  canClaim: boolean;
  reviewNote: string;
  submittedAt: string;
  proofUrl: string;
  universityId: string;
  schools: { id: string; nameZh: string; nameEn: string }[];
  studentIdNumber: string;
  note: string;
  hasDocument: boolean;
}) {
  const { locale } = useLocale();
  const en = locale === "en";

  return (
    <div className="max-w-lg">
      <StudentHeading
        title={en ? "Student verification" : "學生身分驗證"}
        description={
          canClaim
            ? undefined
            : en
              ? "Upload your student ID or enrollment proof. Partner coupons unlock after approval."
              : "上傳學生證或在學證明。通過後才能領取合作商家優惠券。"
        }
      />
      <div className={`${canClaim ? "status-banner-ok" : ""} status-banner mt-6 text-sm`}>
        <p>
          {en ? "Current status: " : "目前狀態："}
          {studentFacingLabel(status, locale, awaitingSync)}
        </p>
        <p className="mt-1 text-brand-deep/70">{studentFacingHint(status, locale, awaitingSync)}</p>
        {submittedAt ? (
          <p className="mt-1 text-brand-deep/55">
            {en ? "Submitted " : "送出時間 "}
            {submittedAt}
          </p>
        ) : null}
        {reviewNote ? (
          <p className="mt-1">
            {en ? "Review note: " : "審核說明："}
            {reviewNote}
          </p>
        ) : null}
      </div>
      {proofUrl ? (
        <a href={proofUrl} target="_blank" rel="noreferrer" className="mt-4 inline-block text-sm text-brand-teal">
          {en ? "View submitted proof" : "查看已上傳的證明文件"}
        </a>
      ) : null}
      {canClaim || awaitingSync ? (
        <div className="mt-6 space-y-3 text-sm text-brand-deep/70">
          {canClaim ? (
            <Link href="/offers?source=merchant" className="text-brand-teal">
              {en ? "Browse partner deals →" : "瀏覽合作優惠 →"}
            </Link>
          ) : (
            <p>{en ? "Please wait until the verified status is saved on your account." : "請稍候，帳號狀態寫入完成後即可領券。"}</p>
          )}
        </div>
      ) : (
        <VerificationForm
          universityId={universityId}
          schools={schools.map((school) => ({
            id: school.id,
            name: presentText(en ? "en" : "zh-TW", school.nameZh, school.nameEn),
          }))}
          status={status}
          studentIdNumber={studentIdNumber}
          note={note}
          hasDocument={hasDocument}
        />
      )}
    </div>
  );
}
