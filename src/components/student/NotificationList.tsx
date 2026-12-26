"use client";

import Link from "next/link";
import { markNotificationRead } from "@/app/student/member-actions";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export function NotificationList({
  rows,
}: {
  rows: {
    id: string;
    titleZh: string;
    titleEn: string;
    bodyZh: string;
    bodyEn: string;
    href: string;
    read: boolean;
    createdAt: string;
  }[];
}) {
  const { locale } = useLocale();
  const en = locale === "en";
  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">{en ? "Notifications" : "通知"}</h1>
      <ul className="mt-8 space-y-3">
        {rows.map((row) => (
          <li key={row.id} className={`border-b border-brand-deep/8 py-4 text-sm ${row.read ? "" : "border-l-2 border-l-brand-coral pl-3"}`}>
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-serif text-lg">{en ? row.titleEn || row.titleZh : row.titleZh}</p>
              <span className={`page-chip ${row.read ? "bg-brand-mint text-brand-deep" : "bg-brand-coral text-white"}`}>
                {row.read ? (en ? "Read" : "已讀") : en ? "Unread" : "未讀"}
              </span>
            </div>
            <p className="mt-1 text-brand-muted">{en ? row.bodyEn || row.bodyZh : row.bodyZh}</p>
            <p className="mt-1 text-brand-muted">{row.createdAt}</p>
            <div className="mt-2 flex gap-4">
              {row.href ? (
                <Link href={row.href} className="font-semibold text-brand-teal">
                  {en ? "Open" : "查看"}
                </Link>
              ) : null}
              {!row.read ? (
                <form action={async (formData) => { await markNotificationRead(formData); }}>
                  <input type="hidden" name="id" value={row.id} />
                  <button type="submit" className="font-semibold text-brand-deep underline">
                    {en ? "Mark read" : "標為已讀"}
                  </button>
                </form>
              ) : null}
            </div>
          </li>
        ))}
        {!rows.length ? <li className="py-8 text-center text-brand-muted">{en ? "No notifications." : "目前沒有通知。"}</li> : null}
      </ul>
    </div>
  );
}
