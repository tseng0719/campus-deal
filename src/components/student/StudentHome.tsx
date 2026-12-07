"use client";

import Link from "next/link";
import { StatBlock } from "@/components/layout/PortalNav";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export function StudentHome({
  saved,
  pending,
  unread,
  coupons,
}: {
  saved: number;
  pending: number;
  unread: number;
  coupons: number;
}) {
  const { locale } = useLocale();
  const en = locale === "en";
  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">{en ? "Welcome back" : "嗨，歡迎回來"}</h1>
      <p className="mt-2 max-w-xl text-sm text-brand-deep/65">
        {en
          ? "You can save, share, and report benefits without uploading a student ID. A school choice is only a preference."
          : "收藏、投稿和回報都不需要上傳學生證。學校只是個人化設定。"}
      </p>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatBlock label={en ? "Saved" : "收藏"} value={String(saved)} />
        <StatBlock label={en ? "In review" : "待審核投稿"} value={String(pending)} />
        <StatBlock label={en ? "Unread" : "未讀通知"} value={String(unread)} />
        <StatBlock label={en ? "Coupons" : "優惠券"} value={String(coupons)} />
      </div>
      <div className="mt-10 space-y-3 text-sm">
        <Link href="/student/share" className="block text-brand-teal">
          {en ? "Share a benefit →" : "分享一則福利 →"}
        </Link>
        <Link href="/student/notifications" className="block text-brand-teal">
          {en ? "Notifications →" : "查看通知 →"}
        </Link>
        <Link href="/offers" className="block text-brand-teal">
          {en ? "Browse offers →" : "瀏覽公開優惠 →"}
        </Link>
      </div>
    </div>
  );
}
