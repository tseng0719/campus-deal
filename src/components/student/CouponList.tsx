"use client";

import Link from "next/link";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { studentFacingHint, studentFacingLabel, type StudentStatus } from "@/lib/student-status";

const labels: Record<string, { zh: string; en: string }> = {
  claimed: { zh: "可使用", en: "Ready" },
  used: { zh: "已使用", en: "Used" },
  expired: { zh: "已過期", en: "Expired" },
  cancelled: { zh: "已取消", en: "Cancelled" },
};

export function CouponList({
  rows,
  status = "unverified",
  canClaim = false,
  awaitingSync = false,
}: {
  rows: { id: string; title: string; code: string; status: string; until: string; terms: string }[];
  status?: StudentStatus;
  canClaim?: boolean;
  awaitingSync?: boolean;
}) {
  const { locale } = useLocale();
  const en = locale === "en";
  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">{en ? "My coupons" : "我的優惠券"}</h1>
      <p className="mt-2 max-w-xl text-sm text-brand-deep/60">
        {en
          ? "Only partner-merchant coupons appear here. Public benefits and student submissions do not need a coupon."
          : "這裡只顯示合作商家的優惠券。公開優惠、校園資源和學生投稿不需要領券。"}
      </p>
      {!canClaim ? (
        <div className="status-banner mt-6 text-sm">
          <p>
            {en ? "Student status: " : "學生身分："}
            {studentFacingLabel(status, locale, awaitingSync)}
          </p>
          <p className="mt-1 text-brand-deep/70">{studentFacingHint(status, locale, awaitingSync)}</p>
          <Link href="/student/verification" className="mt-2 inline-block text-brand-teal">
            {en ? "Complete student verification →" : "完成學生驗證 →"}
          </Link>
        </div>
      ) : null}
      <ul className="mt-8">
        {rows.map((row) => (
          <li key={row.id} className="border-b border-brand-deep/8 py-4">
            <p className="font-serif text-lg text-brand-deep">{row.title}</p>
            <p className="mt-1 font-mono text-sm tracking-wide">
              {en ? "Code" : "核銷碼"} {row.code}
              {row.until ? ` · ${en ? "Until" : "至"} ${row.until}` : ""}
            </p>
            {row.terms ? <p className="mt-1 text-sm text-brand-muted">{row.terms}</p> : null}
            <p className={`page-chip mt-2 ${
              row.status === "claimed"
                ? "bg-brand-mint/50 text-brand-deep"
                : row.status === "used"
                  ? "bg-brand-deep text-brand-cream"
                  : "bg-brand-coral text-white"
            }`}>{en ? labels[row.status]?.en : labels[row.status]?.zh || row.status}</p>
          </li>
        ))}
        {!rows.length ? (
          <li className="py-8 text-center text-sm text-brand-muted">
            {en ? "You have not claimed a partner coupon." : "尚未領取合作商家優惠券。"}
          </li>
        ) : null}
      </ul>
    </div>
  );
}
