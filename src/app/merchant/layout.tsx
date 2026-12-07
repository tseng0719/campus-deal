"use client";

import { usePathname } from "next/navigation";
import { PortalShell } from "@/components/layout/PortalNav";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export default function MerchantLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { locale } = useLocale();
  const en = locale === "en";
  const links = [
    { href: "/merchant", label: "Dashboard" },
    { href: "/merchant/profile", label: en ? "Shop profile" : "商家資料" },
    { href: "/merchant/offers", label: en ? "Offers" : "優惠活動" },
    { href: "/merchant/offers/new", label: en ? "New offer" : "新增優惠" },
    { href: "/merchant/redeem", label: en ? "Redeem" : "優惠核銷" },
    { href: "/merchant/redemptions", label: en ? "Redemption history" : "核銷歷史" },
    { href: "/merchant/analytics", label: en ? "Analytics" : "成效分析" },
  ];

  return (
    <PortalShell
      title={en ? "Merchant portal" : "商家管理後台"}
      links={links}
      activePath={pathname}
    >
      {children}
    </PortalShell>
  );
}
