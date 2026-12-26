"use client";

import Link from "next/link";
import { StatBlock } from "@/components/layout/PortalNav";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { studentFacingHint, studentFacingLabel, type StudentStatus } from "@/lib/student-status";

export function StudentHome({
  saved,
  pending,
  unread,
  coupons,
  status = "unverified",
  awaitingSync = false,
}: {
  saved: number;
  pending: number;
  unread: number;
  coupons: number;
  status?: StudentStatus;
  awaitingSync?: boolean;
}) {
  const { locale } = useLocale();
  const en = locale === "en";
  return (
    <div>
      <h1 className="magazine-title text-3xl">{en ? "Welcome back" : "嗨，歡迎回來"}</h1>
      <p className="mt-2 max-w-xl text-sm text-brand-deep/65">
        {en
          ? "You can save, share, and report benefits without uploading a student ID. A school choice is only a preference."
          : "收藏、投稿和回報都不需要上傳學生證。學校只是個人化設定。"}
      </p>
      <div className={`${status === "verified" && !awaitingSync ? "status-banner-ok" : ""} status-banner mt-6 text-sm`}>
        <p>
          {en ? "Student status: " : "學生身分："}
          {studentFacingLabel(status, locale, awaitingSync)}
        </p>
        <p className="mt-1 text-brand-deep/70">{studentFacingHint(status, locale, awaitingSync)}</p>
        {status !== "verified" || awaitingSync ? (
          <Link href="/student/verification" className="mt-2 inline-block text-brand-teal">
            {en ? "Go to student verification →" : "前往學生驗證 →"}
          </Link>
        ) : (
          <Link href="/offers?source=merchant" className="mt-2 inline-block text-brand-teal">
            {en ? "Claim a partner coupon →" : "領取合作優惠券 →"}
          </Link>
        )}
      </div>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatBlock label={en ? "Saved" : "收藏"} value={String(saved)} />
        <StatBlock label={en ? "In review" : "待審核投稿"} value={String(pending)} />
        <StatBlock label={en ? "Unread" : "未讀通知"} value={String(unread)} />
        <StatBlock label={en ? "Coupons" : "優惠券"} value={String(coupons)} />
      </div>
      <div className="mt-10 grid gap-3 sm:grid-cols-3">
        <Link href="/student/share" className="rounded-full bg-brand-deep px-4 py-3 text-center text-sm text-brand-cream hover:bg-brand-teal">
          {en ? "Share a benefit →" : "分享一則福利 →"}
        </Link>
        <Link href="/student/notifications" className="rounded-full bg-brand-sage/35 px-4 py-3 text-center text-sm text-brand-deep hover:bg-brand-sage/50">
          {en ? "Notifications →" : "查看通知 →"}
        </Link>
        <Link href="/offers" className="rounded-full bg-brand-butter/70 px-4 py-3 text-center text-sm text-brand-deep hover:bg-brand-butter">
          {en ? "Browse offers →" : "瀏覽公開優惠 →"}
        </Link>
      </div>
    </div>
  );
}
