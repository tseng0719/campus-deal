"use client";

import Link from "next/link";
import { useState } from "react";
import { EmptyState, FilterChips, primaryButton, StudentHeading } from "@/components/student/StudentUi";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { presentText } from "@/lib/i18n/to-english";
import { studentFacingHint, studentFacingLabel, type StudentStatus } from "@/lib/student-status";

const labels: Record<string, { zh: string; en: string }> = {
  claimed: { zh: "可使用", en: "Ready" },
  used: { zh: "已使用", en: "Used" },
  expired: { zh: "已過期", en: "Expired" },
  cancelled: { zh: "已取消", en: "Cancelled" },
};

type View = "claimed" | "used" | "closed";

type CouponRow = {
  id: string;
  title: string;
  titleEn?: string;
  href: string;
  discount: string;
  discountEn?: string;
  code: string;
  status: string;
  until: string;
  expiringSoon: boolean;
  usedAt: string;
  terms: string;
};

function viewOf(status: string): View {
  if (status === "claimed") return "claimed";
  if (status === "used") return "used";
  return "closed";
}

export function CouponList({
  rows,
  initialView = "claimed",
  status = "unverified",
  canClaim = false,
  awaitingSync = false,
}: {
  rows: CouponRow[];
  initialView?: View;
  status?: StudentStatus;
  canClaim?: boolean;
  awaitingSync?: boolean;
}) {
  const { locale } = useLocale();
  const en = locale === "en";
  const [view, setView] = useState<View>(initialView);
  const [copied, setCopied] = useState("");
  const count = (target: View) => rows.filter((row) => viewOf(row.status) === target).length;
  const visible = rows.filter((row) => viewOf(row.status) === view);

  async function copy(row: CouponRow) {
    try {
      await navigator.clipboard.writeText(row.code);
      setCopied(row.id);
      window.setTimeout(() => setCopied((current) => (current === row.id ? "" : current)), 1800);
    } catch {
      setCopied("");
    }
  }

  const emptyText: Record<View, string> = {
    claimed: en ? "No coupons ready to use." : "目前沒有可使用的優惠券。",
    used: en ? "You haven't used a coupon yet." : "還沒有使用過的優惠券。",
    closed: en ? "No expired coupons." : "沒有已失效的優惠券。",
  };

  return (
    <div>
      <StudentHeading
        title={en ? "My coupons" : "我的優惠券"}
        description={en ? "Show the code at the partner shop to redeem." : "到合作店家出示核銷碼即可使用。"}
        action={
          canClaim ? (
            <Link href="/offers?source=merchant" className={primaryButton}>
              {en ? "Claim more" : "領取更多優惠"}
            </Link>
          ) : null
        }
      />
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
      <FilterChips
        value={view}
        onChange={setView}
        options={[
          { value: "claimed", label: en ? "Ready" : "可使用", count: count("claimed") },
          { value: "used", label: en ? "Used" : "已使用", count: count("used") },
          { value: "closed", label: en ? "Expired" : "已失效", count: count("closed") },
        ]}
      />
      {visible.length ? (
        <ul className="mt-5 space-y-3">
          {visible.map((row) => {
            const ready = row.status === "claimed";
            const title = presentText(locale, row.title, row.titleEn) || (en ? "Partner coupon" : "合作優惠券");
            return (
              <li key={row.id} className="rounded-2xl bg-brand-surface/80 px-5 py-4">
                <div className="flex flex-wrap items-center gap-2">
                  {row.href ? (
                    <Link href={row.href} className="font-serif text-lg text-brand-deep hover:text-brand-teal">
                      {title}
                    </Link>
                  ) : (
                    <p className="font-serif text-lg text-brand-deep">{title}</p>
                  )}
                  {row.discount ? <span className="page-chip bg-brand-butter/70 text-brand-deep">{presentText(locale, row.discount, row.discountEn)}</span> : null}
                  {row.expiringSoon ? (
                    <span className="page-chip bg-brand-coral text-white">{en ? "Expiring soon" : "即將到期"}</span>
                  ) : null}
                  {view === "closed" ? (
                    <span className="page-chip bg-brand-deep/10 text-brand-deep">
                      {(en ? labels[row.status]?.en : labels[row.status]?.zh) || row.status}
                    </span>
                  ) : null}
                </div>
                {ready ? (
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <span className="rounded-xl border border-dashed border-brand-deep/30 bg-brand-cream px-3 py-1.5 font-mono text-lg tracking-widest text-brand-deep">
                      {row.code}
                    </span>
                    <button type="button" onClick={() => copy(row)} className="text-sm text-brand-teal">
                      {copied === row.id ? (en ? "Copied" : "已複製") : en ? "Copy code" : "複製核銷碼"}
                    </button>
                  </div>
                ) : (
                  <p className="mt-2 font-mono text-sm text-brand-muted">{row.code}</p>
                )}
                <p className="mt-2 text-sm text-brand-muted">
                  {row.status === "used" && row.usedAt
                    ? `${en ? "Used on" : "使用時間"} ${row.usedAt}`
                    : row.until
                      ? `${en ? "Valid until" : "有效期限至"} ${row.until}`
                      : en
                        ? "No expiry date"
                        : "無使用期限"}
                </p>
                {ready && row.terms ? <p className="mt-1 text-xs text-brand-muted">{presentText(locale, row.terms)}</p> : null}
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState
          text={emptyText[view]}
          href={view === "claimed" && canClaim ? "/offers?source=merchant" : undefined}
          action={en ? "Browse partner deals" : "瀏覽合作優惠"}
        />
      )}
    </div>
  );
}
