"use client";

import { usePathname } from "next/navigation";
import { PortalShell } from "@/components/layout/PortalNav";

const links = [
  { href: "/merchant", label: "Dashboard" },
  { href: "/merchant/profile", label: "商家資料" },
  { href: "/merchant/offers", label: "優惠活動" },
  { href: "/merchant/offers/new", label: "新增優惠" },
  { href: "/merchant/redeem", label: "優惠核銷" },
  { href: "/merchant/redemptions", label: "核銷歷史" },
  { href: "/merchant/analytics", label: "成效分析" },
];

export default function MerchantLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  return (
    <PortalShell title="商家管理後台" links={links} activePath={pathname}>
      {children}
    </PortalShell>
  );
}
