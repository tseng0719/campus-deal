"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PortalShell } from "@/components/layout/PortalNav";
import { useLocale } from "@/lib/i18n/LocaleProvider";

type AdminItem = { href: string; zh: string; en: string };

const review: AdminItem[] = [
  { href: "/admin/submissions", zh: "投稿", en: "Submissions" },
  { href: "/admin/reports", zh: "回報", en: "Reports" },
  { href: "/admin/verifications", zh: "學生身分", en: "Student ID" },
  { href: "/admin/merchants", zh: "商家", en: "Merchants" },
  { href: "/admin/offers", zh: "合作優惠", en: "Partner offers" },
];

const content: AdminItem[] = [
  { href: "/admin/curated-offers", zh: "官方優惠", en: "Official offers" },
  { href: "/admin/campus-explore", zh: "校園優惠", en: "Campus deals" },
  { href: "/admin/brands", zh: "品牌", en: "Brands" },
  { href: "/admin/announcements", zh: "公告", en: "Announcements" },
];

const settings: AdminItem[] = [
  { href: "/admin/members", zh: "會員", en: "Members" },
  { href: "/admin/universities", zh: "學校", en: "Schools" },
  { href: "/admin/categories", zh: "分類", en: "Categories" },
  { href: "/admin/audit-logs", zh: "紀錄", en: "Audit log" },
];

const sections = [
  { href: "/admin", zh: "總覽", en: "Overview", items: [] as AdminItem[], match: [] as string[] },
  {
    href: "/admin/submissions",
    zh: "審核",
    en: "Review",
    items: review,
    match: [...review.map((item) => item.href), "/admin/library-submissions"],
  },
  {
    href: "/admin/curated-offers",
    zh: "內容",
    en: "Content",
    items: content,
    match: content.map((item) => item.href),
  },
  {
    href: "/admin/members",
    zh: "設定",
    en: "Settings",
    items: settings,
    match: settings.map((item) => item.href),
  },
];

function itemIsCurrent(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminChrome({
  children,
  schoolName,
  schoolNameEn,
}: {
  children: React.ReactNode;
  schoolName: string;
  schoolNameEn: string;
}) {
  const pathname = usePathname();
  const { locale } = useLocale();
  const en = locale === "en";
  const current =
    pathname === "/admin"
      ? sections[0]
      : sections.find((section) => section.match.some((href) => itemIsCurrent(pathname, href)));
  const title = schoolName
    ? en
      ? `${schoolNameEn || schoolName} admin`
      : `${schoolName}管理員`
    : en
      ? "Admin"
      : "平台管理後台";

  return (
    <PortalShell
      title={title}
      links={sections.map((section) => ({
        href: section.href,
        label: en ? section.en : section.zh,
        match: section.match,
      }))}
      activePath={pathname}
    >
      {current?.items.length ? (
        <nav className="mb-6 flex gap-2 overflow-x-auto border-b border-brand-deep/10 pb-3">
          {current.items.map((item) => {
            const active = itemIsCurrent(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={
                  active
                    ? "shrink-0 bg-brand-sage/40 px-3 py-1.5 text-sm text-brand-deep"
                    : "shrink-0 bg-brand-mint/30 px-3 py-1.5 text-sm text-brand-deep hover:bg-brand-mint/50"
                }
              >
                {en ? item.en : item.zh}
              </Link>
            );
          })}
        </nav>
      ) : null}
      {children}
    </PortalShell>
  );
}
