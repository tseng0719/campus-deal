"use client";

import Link from "next/link";
import { primaryButton, secondaryButton } from "@/components/student/StudentUi";
import { UnreadBadge, useUnreadNotifications } from "@/components/student/UnreadBadge";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { presentText } from "@/lib/i18n/to-english";
import { studentFacingHint, studentFacingLabel, type StudentStatus } from "@/lib/student-status";

export type StudentHomeData = {
  name: string;
  saved: number;
  pending: number;
  unread: number;
  coupons: number;
  used: number;
  status: StudentStatus;
  awaitingSync: boolean;
  school: { nameZh: string; nameEn: string; href: string } | null;
  notices: {
    id: string;
    titleZh: string;
    titleEn: string;
    bodyZh: string;
    bodyEn: string;
    read: boolean;
    createdAt: string;
  }[];
  expiring: { id: string; title: string; titleEn?: string; until: string }[];
  attention: { id: string; name: string; nameEn?: string; status: string }[];
};

export function StudentHome({ data }: { data: StudentHomeData }) {
  const { locale } = useLocale();
  const en = locale === "en";
  const verified = data.status === "verified" && !data.awaitingSync;
  const unread = useUnreadNotifications(data.unread);
  const stats = [
    { href: "/student/favorites", label: en ? "Saved" : "收藏", value: data.saved },
    {
      href: "/student/coupons",
      label: en ? "Ready coupons" : "可用優惠券",
      value: data.coupons,
      hint: data.used ? (en ? `${data.used} used` : `已使用 ${data.used} 張`) : "",
    },
    { href: "/student/submissions", label: en ? "In review" : "待審核投稿", value: data.pending },
    { href: "/student/notifications", label: en ? "Unread" : "未讀通知", value: unread, alert: unread > 0 },
  ];
  const hasTodo = data.expiring.length > 0 || data.attention.length > 0;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="magazine-title text-3xl">
            {en ? `Welcome back${data.name ? `, ${presentText("en", data.name)}` : ""}` : `嗨${data.name ? `，${data.name}` : "，歡迎回來"}`}
          </h1>
          <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-brand-muted">
            <span className={`page-chip ${verified ? "bg-brand-sage/30 text-brand-deep" : "bg-brand-peach/50 text-brand-deep"}`}>
              {en ? "Student status: " : "學生身分："}
              {studentFacingLabel(data.status, locale, data.awaitingSync)}
            </span>
            {data.school ? (
              <Link href={data.school.href} className="text-brand-teal hover:underline">
                {en ? presentText("en", data.school.nameZh, data.school.nameEn) : data.school.nameZh} →
              </Link>
            ) : (
              <Link href="/student/profile" className="text-brand-teal hover:underline">
                {en ? "Set your school →" : "設定就讀學校 →"}
              </Link>
            )}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/offers" className={primaryButton}>
            {en ? "Browse offers" : "瀏覽優惠"}
          </Link>
          <Link href="/student/share" className={secondaryButton}>
            {en ? "Share a benefit" : "分享福利"}
          </Link>
        </div>
      </div>

      {!verified ? (
        <div className="status-banner text-sm">
          <p>{studentFacingHint(data.status, locale, data.awaitingSync)}</p>
          <Link href="/student/verification" className="mt-2 inline-block text-brand-teal">
            {en ? "Go to student verification →" : "前往學生驗證 →"}
          </Link>
        </div>
      ) : null}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((stat) => (
          <Link
            key={stat.href}
            href={stat.href}
            className="rounded-2xl bg-brand-surface/80 px-4 py-4 transition-colors hover:bg-brand-sage/20"
          >
            <p className="text-xs tracking-wider text-brand-teal">{stat.label}</p>
            <p className={`mt-1 font-serif text-3xl ${stat.alert ? "text-brand-coral" : "text-brand-deep"}`}>
              {stat.value}
            </p>
            {stat.hint ? <p className="mt-1 text-xs text-brand-muted">{stat.hint}</p> : null}
          </Link>
        ))}
      </div>

      {hasTodo ? (
        <section>
          <h2 className="font-serif text-xl text-brand-deep">{en ? "Needs attention" : "待處理"}</h2>
          <ul className="mt-3 divide-y divide-brand-deep/8 rounded-2xl bg-brand-butter/30 px-4 text-sm">
            {data.expiring.map((item) => (
              <li key={item.id}>
                <Link href="/student/coupons" className="flex flex-wrap justify-between gap-2 py-3 hover:text-brand-teal">
                  <span>{en ? `Coupon expiring: ${presentText(locale, item.title, item.titleEn)}` : `優惠券即將到期：${item.title}`}</span>
                  <span className="text-brand-muted">{item.until}</span>
                </Link>
              </li>
            ))}
            {data.attention.map((item) => (
              <li key={item.id}>
                <Link
                  href={`/student/submissions/${item.id}`}
                  className="flex flex-wrap justify-between gap-2 py-3 hover:text-brand-teal"
                >
                  <span>{presentText(locale, item.name, item.nameEn)}</span>
                  <span className="text-brand-muted">
                    {item.status === "draft"
                      ? en
                        ? "Finish draft"
                        : "繼續完成草稿"
                      : en
                        ? "Revision needed"
                        : "需要補充資料"}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section>
        <div className="flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 font-serif text-xl text-brand-deep">
            {en ? "Recent notifications" : "最新通知"}
            <UnreadBadge count={unread} en={en} />
          </h2>
          <Link href="/student/notifications" className="text-sm text-brand-teal">
            {en ? "See all →" : "查看全部 →"}
          </Link>
        </div>
        {data.notices.length ? (
          <ul className="mt-3 divide-y divide-brand-deep/8">
            {data.notices.map((notice) => (
              <li key={notice.id}>
                <Link href="/student/notifications" className="block py-3 text-sm hover:text-brand-teal">
                  <span className="flex items-center gap-2">
                    {!notice.read ? <span className="h-2 w-2 shrink-0 rounded-full bg-brand-coral" aria-hidden /> : null}
                    <span className={notice.read ? "text-brand-deep/70" : "font-semibold text-brand-deep"}>
                      {presentText(locale, notice.titleZh, notice.titleEn)}
                    </span>
                    <span className="ml-auto shrink-0 text-xs text-brand-muted">{notice.createdAt}</span>
                  </span>
                  {presentText(locale, notice.bodyZh, notice.bodyEn) ? (
                    <span className="mt-1 block truncate text-brand-muted">
                      {presentText(locale, notice.bodyZh, notice.bodyEn)}
                    </span>
                  ) : null}
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-brand-muted">{en ? "No notifications yet." : "目前沒有通知。"}</p>
        )}
      </section>
    </div>
  );
}
