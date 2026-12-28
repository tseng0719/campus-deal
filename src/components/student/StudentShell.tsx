"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PortalShell } from "@/components/layout/PortalNav";
import { UnreadBadge, useUnreadNotifications } from "@/components/student/UnreadBadge";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { cn } from "@/lib/utils";

type Tab = { href: string; label: string };

export function StudentShell({
  unread,
  children,
}: {
  unread: number;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { locale } = useLocale();
  const en = locale === "en";
  const count = useUnreadNotifications(unread);

  const groups: { href: string; label: string; tabs: Tab[] }[] = [
    {
      href: "/student/favorites",
      label: en ? "Saved & coupons" : "收藏與優惠券",
      tabs: [
        { href: "/student/favorites", label: en ? "Favorites" : "我的收藏" },
        { href: "/student/coupons", label: en ? "Coupons" : "我的優惠券" },
      ],
    },
    {
      href: "/student/submissions",
      label: en ? "Shares & reports" : "投稿與回報",
      tabs: [
        { href: "/student/submissions", label: en ? "My submissions" : "我的投稿" },
        { href: "/student/share", label: en ? "Share a benefit" : "分享福利" },
        { href: "/student/reports", label: en ? "My reports" : "我的回報" },
      ],
    },
    {
      href: "/student/profile",
      label: en ? "Account" : "帳號設定",
      tabs: [
        { href: "/student/profile", label: en ? "Profile" : "我的資料" },
        { href: "/student/verification", label: en ? "Student verification" : "學生驗證" },
      ],
    },
  ];
  const [saved, shares, account] = groups.map((group) => ({
    href: group.href,
    label: group.label,
    match: group.tabs.map((tab) => tab.href),
  }));

  const links = [
    { href: "/student", label: en ? "Home" : "會員首頁" },
    saved,
    shares,
    {
      href: "/student/notifications",
      label: en ? "Notifications" : "通知",
      badge: <UnreadBadge count={count} en={en} />,
    },
    account,
  ];

  const group = groups.find((item) => item.tabs.some((tab) => tab.href === pathname));

  return (
    <PortalShell
      title={en ? "Student center" : "學生會員中心"}
      links={links}
      activePath={pathname}
      wrapOnMobile
    >
      {group ? (
        <nav
          aria-label={group.label}
          className="mb-6 flex gap-1 overflow-x-auto border-b border-brand-deep/10"
        >
          {group.tabs.map((tab) => {
            const active = tab.href === pathname;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "shrink-0 border-b-2 px-3 py-2 text-sm",
                  active
                    ? "border-brand-deep font-semibold text-brand-deep"
                    : "border-transparent text-brand-muted hover:text-brand-deep",
                )}
              >
                {tab.label}
              </Link>
            );
          })}
        </nav>
      ) : null}
      {children}
    </PortalShell>
  );
}
