"use client";

import type { NavGroup, NavItem } from "@/components/layout/GroupedPortal";
import { MemberPortal } from "@/components/layout/MemberPortal";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import type { UnreadNotice } from "@/lib/notification-targets";

const home: NavItem = { href: "/student", zh: "會員首頁", en: "Home" };

const groups: NavGroup[] = [
  {
    id: "deals",
    zh: "我的優惠",
    en: "My deals",
    items: [
      { href: "/student/coupons", zh: "我的優惠券", en: "Coupons" },
      { href: "/student/favorites", zh: "我的收藏", en: "Favorites" },
    ],
  },
  {
    id: "share",
    zh: "投稿與回報",
    en: "Shares & reports",
    items: [
      { href: "/student/submissions", zh: "我的投稿", en: "My submissions" },
      { href: "/student/share", zh: "分享福利", en: "Share a benefit" },
      { href: "/student/reports", zh: "我的回報", en: "My reports" },
    ],
  },
  {
    id: "notices",
    zh: "訊息",
    en: "Messages",
    items: [{ href: "/student/notifications", zh: "通知", en: "Notifications" }],
  },
  {
    id: "account",
    zh: "帳號設定",
    en: "Account",
    items: [
      { href: "/student/profile", zh: "我的資料", en: "Profile" },
      { href: "/student/verification", zh: "學生驗證", en: "Student verification" },
    ],
  },
];

export function StudentShell({
  unread,
  notices,
  children,
}: {
  unread: number;
  notices: UnreadNotice[];
  children: React.ReactNode;
}) {
  const { locale } = useLocale();
  return (
    <MemberPortal
      title={locale === "en" ? "Student center" : "學生會員中心"}
      home={home}
      guide="student"
      groups={groups}
      notificationsHref="/student/notifications"
      unread={unread}
      initialNotices={notices}
    >
      {children}
    </MemberPortal>
  );
}
