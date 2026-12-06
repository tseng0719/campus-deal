"use client";

import { usePathname } from "next/navigation";
import { PortalShell } from "@/components/layout/PortalNav";

const links = [
  { href: "/student", label: "會員首頁" },
  { href: "/student/profile", label: "個人資料" },
  { href: "/student/verification", label: "學生身分驗證" },
  { href: "/student/coupons", label: "我的優惠券" },
  { href: "/student/favorites", label: "我的收藏" },
  { href: "/student/history", label: "使用紀錄" },
  { href: "/student/savings", label: "省錢紀錄" },
];

export default function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  return (
    <PortalShell title="學生會員中心" links={links} activePath={pathname}>
      {children}
    </PortalShell>
  );
}
