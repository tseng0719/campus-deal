"use client";

import { usePathname } from "next/navigation";
import { PortalShell } from "@/components/layout/PortalNav";

const links = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/members", label: "會員管理" },
  { href: "/admin/verifications", label: "學生身分審核" },
  { href: "/admin/merchants", label: "商家審核" },
  { href: "/admin/brands", label: "品牌管理" },
  { href: "/admin/curated-offers", label: "官方優惠" },
  { href: "/admin/campus-explore", label: "校園優惠" },
  { href: "/admin/offers", label: "合作優惠審核" },
  { href: "/admin/universities", label: "學校管理" },
  { href: "/admin/categories", label: "分類管理" },
  { href: "/admin/announcements", label: "公告管理" },
  { href: "/admin/reports", label: "檢舉管理" },
  { href: "/admin/audit-logs", label: "系統紀錄" },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  return (
    <PortalShell title="平台管理後台" links={links} activePath={pathname}>
      {children}
    </PortalShell>
  );
}
