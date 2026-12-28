"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { markOwnNotificationsRead } from "@/app/notification-actions";
import { EmptyState, FilterChips, secondaryButton, StudentHeading } from "@/components/student/StudentUi";
import { notifyUnreadChanged } from "@/components/student/UnreadBadge";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { presentText } from "@/lib/i18n/to-english";

type Row = {
  id: string;
  titleZh: string;
  titleEn: string;
  bodyZh: string;
  bodyEn: string;
  href: string;
  read: boolean;
  createdAt: string;
};

export function NotificationList({ rows }: { rows: Row[] }) {
  const { locale } = useLocale();
  const en = locale === "en";
  const router = useRouter();
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [readIds, setReadIds] = useState<Set<string>>(new Set());
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  const isRead = (row: Row) => row.read || readIds.has(row.id);
  const unread = rows.filter((row) => !isRead(row)).length;
  const visible = filter === "unread" ? rows.filter((row) => !isRead(row)) : rows;

  function markOne(id: string, href?: string) {
    setMessage("");
    startTransition(async () => {
      const result = await markOwnNotificationsRead([id]);
      if (result.error) {
        setMessage(locale === "en" && result.error === "請先登入" ? "Please sign in" : presentText(locale, result.error));
        return;
      }
      setReadIds((current) => new Set(current).add(id));
      notifyUnreadChanged();
      if (href) router.push(href);
    });
  }

  function markAll() {
    setMessage("");
    startTransition(async () => {
      const result = await markOwnNotificationsRead();
      if (result.error) {
        setMessage(locale === "en" && result.error === "請先登入" ? "Please sign in" : presentText(locale, result.error));
        return;
      }
      setReadIds(new Set(rows.map((row) => row.id)));
      notifyUnreadChanged();
    });
  }

  return (
    <div>
      <StudentHeading
        title={en ? "Notifications" : "通知"}
        description={
          unread
            ? en
              ? `${unread} unread`
              : `有 ${unread} 則未讀通知`
            : en
              ? "You're all caught up."
              : "目前沒有未讀通知。"
        }
        action={
          unread ? (
            <button type="button" onClick={markAll} disabled={pending} className={secondaryButton}>
              {en ? "Mark all read" : "全部標為已讀"}
            </button>
          ) : null
        }
      />
      {rows.length ? (
        <FilterChips
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: en ? "All" : "全部", count: rows.length },
            { value: "unread", label: en ? "Unread" : "未讀", count: unread },
          ]}
        />
      ) : null}
      {message ? <p className="mt-4 text-sm text-brand-coral">{presentText(locale, message)}</p> : null}
      {visible.length ? (
        <ul className="mt-5 space-y-2">
          {visible.map((row) => {
            const read = isRead(row);
            const body = presentText(locale, row.bodyZh, row.bodyEn);
            return (
              <li
                key={row.id}
                className={`rounded-2xl px-4 py-4 text-sm ${read ? "border border-brand-deep/8" : "bg-brand-peach/25"}`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  {!read ? <span className="h-2 w-2 rounded-full bg-brand-coral" aria-hidden /> : null}
                  <p className={`font-serif text-lg ${read ? "text-brand-deep/70" : "text-brand-deep"}`}>
                    {presentText(locale, row.titleZh, row.titleEn)}
                  </p>
                  {!read ? <span className="sr-only">{en ? "Unread" : "未讀"}</span> : null}
                  <span className="ml-auto text-xs text-brand-muted">{row.createdAt}</span>
                </div>
                {body ? <p className="mt-1 text-brand-muted">{body}</p> : null}
                {row.href || !read ? (
                  <div className="mt-2 flex gap-4">
                    {row.href ? (
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => (read ? router.push(row.href) : markOne(row.id, row.href))}
                        className="font-semibold text-brand-teal"
                      >
                        {en ? "Open" : "查看"}
                      </button>
                    ) : null}
                    {!read ? (
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => markOne(row.id)}
                        className="text-brand-deep underline"
                      >
                        {en ? "Mark read" : "標為已讀"}
                      </button>
                    ) : null}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState
          text={
            rows.length
              ? en
                ? "No unread notifications."
                : "沒有未讀通知。"
              : en
                ? "No notifications yet."
                : "目前沒有通知。"
          }
        />
      )}
    </div>
  );
}
