"use client";

import { usePathname } from "next/navigation";
import { PortalShell } from "@/components/layout/PortalNav";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export default function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { locale } = useLocale();
  const en = locale === "en";
  const links = [
    { href: "/student", label: en ? "Home" : "會員首頁" },
    { href: "/student/profile", label: en ? "My profile" : "我的資料" },
    { href: "/student/favorites", label: en ? "My favorites" : "我的收藏" },
    { href: "/student/share", label: en ? "Share a benefit" : "分享福利" },
    { href: "/student/submissions", label: en ? "My submissions" : "我的投稿" },
    { href: "/student/reports", label: en ? "My reports" : "我的回報" },
    { href: "/student/verification", label: en ? "Student ID" : "學生驗證" },
    { href: "/student/coupons", label: en ? "My coupons" : "我的優惠券" },
    { href: "/student/notifications", label: en ? "Notifications" : "通知" },
  ];

  return (
    <PortalShell
      title={en ? "Student center" : "學生會員中心"}
      links={links}
      activePath={pathname}
    >
      {children}
    </PortalShell>
  );
}
