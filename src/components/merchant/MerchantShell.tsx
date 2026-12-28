"use client";

import type { NavGroup, NavItem } from "@/components/layout/GroupedPortal";
import { MemberPortal } from "@/components/layout/MemberPortal";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import type { UnreadNotice } from "@/lib/notification-targets";

const home: NavItem = { href: "/merchant", zh: "總覽", en: "Overview" };

const groups: NavGroup[] = [
  {
    id: "offers",
    zh: "優惠管理",
    en: "Offers",
    items: [
      { href: "/merchant/offers", zh: "優惠活動", en: "My offers", exclude: ["/merchant/offers/new"] },
      { href: "/merchant/offers/new", zh: "新增優惠", en: "New offer" },
    ],
  },
  {
    id: "redeem",
    zh: "核銷與成效",
    en: "Redemption",
    items: [
      { href: "/merchant/redeem", zh: "優惠核銷", en: "Redeem" },
      { href: "/merchant/redemptions", zh: "領取與核銷紀錄", en: "Claims & redemptions" },
      { href: "/merchant/analytics", zh: "成效分析", en: "Analytics" },
    ],
  },
  {
    id: "notices",
    zh: "訊息",
    en: "Messages",
    items: [{ href: "/merchant/notifications", zh: "通知", en: "Notifications" }],
  },
  {
    id: "shop",
    zh: "店家設定",
    en: "Shop",
    items: [{ href: "/merchant/profile", zh: "商家資料", en: "Shop profile" }],
  },
];

export function MerchantShell({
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
      title={locale === "en" ? "Merchant portal" : "商家管理後台"}
      home={home}
      guide="merchant"
      groups={groups}
      notificationsHref="/merchant/notifications"
      unread={unread}
      initialNotices={notices}
    >
      {children}
    </MemberPortal>
  );
}
