"use client";

import { queueTotal, useAdminQueue, type AdminQueueItem } from "@/components/admin/AdminQueue";
import { GroupedPortal, type NavGroup as AdminGroup, type NavItem as AdminItem } from "@/components/layout/GroupedPortal";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { presentText } from "@/lib/i18n/to-english";
import { adminHref } from "@/lib/roles";

const overview: AdminItem = { href: "/admin", zh: "總覽報表", en: "Overview" };
const verifications: AdminItem = { href: "/admin/verifications", zh: "學生驗證", en: "Student verification" };
const partnerships: AdminItem = { href: "/admin/partnerships", zh: "校級特約優惠", en: "Campus partnerships" };
const submissions: AdminItem = {
  href: "/admin/submissions",
  zh: "學生投稿",
  en: "Submissions",
  match: ["/admin/submissions", "/admin/library-submissions"],
};
const reports: AdminItem = { href: "/admin/reports", zh: "問題回報", en: "Reports" };
const benefits: AdminItem = { href: "/admin/campus-explore", zh: "校園福利", en: "Campus benefits" };

const toSuper = (item: AdminItem): AdminItem => ({
  ...item,
  href: adminHref(item.href, true),
  match: item.match?.map((href) => adminHref(href, true)),
});

const superOverview = toSuper({ href: "/admin", zh: "全平台統計分析", en: "Platform analytics" });

const superGroups: AdminGroup[] = (
  [
    {
      id: "review",
      zh: "資格與優惠審核",
      en: "Approvals",
      items: [
        { href: "/admin/merchants", zh: "商家帳號審核", en: "Merchant accounts" },
        { href: "/admin/school-admins", zh: "學校管理員資格", en: "School admins" },
        { href: "/admin/offers", zh: "一般商家優惠", en: "Merchant deals" },
        verifications,
        partnerships,
      ],
    },
    { id: "feedback", zh: "學生回饋", en: "Student feedback", items: [submissions, reports] },
    {
      id: "content",
      zh: "內容管理",
      en: "Content",
      items: [
        { href: "/admin/curated-offers", zh: "官方整理優惠", en: "Official curated" },
        { href: "/admin/brands", zh: "品牌", en: "Brands" },
        benefits,
        { href: "/admin/announcements", zh: "公告", en: "Announcements" },
      ],
    },
    {
      id: "platform",
      zh: "平台管理",
      en: "Platform",
      items: [
        { href: "/admin/universities", zh: "學校資料", en: "Schools" },
        { href: "/admin/members", zh: "使用者及權限", en: "Users & permissions" },
        { href: "/admin/categories", zh: "分類", en: "Categories" },
        { href: "/admin/audit-logs", zh: "操作紀錄", en: "Audit log" },
      ],
    },
  ] as AdminGroup[]
).map((group) => ({ ...group, items: group.items.map(toSuper) }));

const schoolGroups: AdminGroup[] = [
  { id: "review", zh: "審核", en: "Approvals", items: [verifications, partnerships, submissions] },
  { id: "content", zh: "內容管理", en: "Content", items: [benefits] },
  {
    id: "platform",
    zh: "管理",
    en: "Manage",
    items: [{ href: "/admin/audit-logs", zh: "我的操作紀錄", en: "My activity" }],
  },
];

export function AdminChrome({
  children,
  schoolName,
  schoolNameEn,
  isSchoolAdmin,
  initialQueue,
}: {
  children: React.ReactNode;
  schoolName: string;
  schoolNameEn: string;
  isSchoolAdmin: boolean;
  initialQueue: AdminQueueItem[];
}) {
  const { locale } = useLocale();
  const en = locale === "en";
  const queue = useAdminQueue(initialQueue);
  const title = isSchoolAdmin
    ? en
      ? `${presentText("en", schoolName, schoolNameEn)} admin`
      : `${schoolName || "學校"}管理員`
    : en
      ? "Super admin"
      : "最高管理員後台";

  return (
    <GroupedPortal
      title={title}
      guide={isSchoolAdmin ? "school" : undefined}
      home={isSchoolAdmin ? overview : superOverview}
      groups={isSchoolAdmin ? schoolGroups : superGroups}
      counts={Object.fromEntries(queue.map((item) => [item.href, item.count]))}
      homeCount={queueTotal(queue)}
      badgeLabel={(count) => (en ? `${count} items to review` : `${count} 件待處理`)}
    >
      {children}
    </GroupedPortal>
  );
}
