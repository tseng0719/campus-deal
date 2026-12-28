"use client";

import { useState, type ReactNode } from "react";
import { markOwnNotificationsRead } from "@/app/notification-actions";
import { GroupedPortal, type NavGroup, type NavItem } from "@/components/layout/GroupedPortal";
import { notifyUnreadChanged, useUnreadNotices, useUnreadNotifications } from "@/components/student/UnreadBadge";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import type { UnreadNotice } from "@/lib/notification-targets";
import type { GuideRole } from "@/lib/portal-guides";
import { presentText } from "@/lib/i18n/to-english";
import { cleanNotificationBody } from "@/lib/student-format";

function NoticeBanner({ notices, en }: { notices: UnreadNotice[]; en: boolean }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  if (!notices.length) return null;

  async function dismiss() {
    setPending(true);
    setError("");
    const result = await markOwnNotificationsRead(notices.map((notice) => notice.id));
    setPending(false);
    if (result.error) {
      setError(presentText(en ? "en" : "zh-TW", result.error));
      return;
    }
    notifyUnreadChanged();
  }

  return (
    <section className="mb-6 rounded-2xl border border-brand-coral/40 bg-brand-peach/25 px-4 py-3 text-sm" aria-label={en ? "New updates" : "新訊息"}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <ul className="min-w-0 flex-1 space-y-2">
          {notices.slice(0, 3).map((notice) => {
            const locale = en ? "en" : "zh-TW";
            const body = presentText(locale, cleanNotificationBody(notice.bodyZh), cleanNotificationBody(notice.bodyEn));
            return (
              <li key={notice.id}>
                <p className="font-semibold text-brand-deep">{presentText(locale, notice.titleZh, notice.titleEn)}</p>
                {body ? <p className="text-brand-muted">{body}</p> : null}
              </li>
            );
          })}
          {notices.length > 3 ? (
            <li className="text-brand-muted">{en ? `+${notices.length - 3} more` : `還有 ${notices.length - 3} 則`}</li>
          ) : null}
        </ul>
        <button
          type="button"
          disabled={pending}
          onClick={() => void dismiss()}
          className="shrink-0 rounded-full border border-brand-deep/20 bg-brand-surface px-3 py-1 text-brand-deep hover:bg-brand-sage/20"
        >
          {en ? "Got it" : "知道了"}
        </button>
      </div>
      {error ? <p className="mt-2 text-brand-coral">{error}</p> : null}
    </section>
  );
}

export function MemberPortal({
  title,
  home,
  groups,
  notificationsHref,
  unread,
  initialNotices,
  guide,
  children,
}: {
  guide?: GuideRole;
  title: string;
  home: NavItem;
  groups: NavGroup[];
  notificationsHref: string;
  unread: number;
  initialNotices: UnreadNotice[];
  children: ReactNode;
}) {
  const { locale } = useLocale();
  const en = locale === "en";
  const count = useUnreadNotifications(unread);
  const notices = useUnreadNotices(initialNotices);
  const counts: Record<string, number> = {};
  for (const notice of notices) {
    if (notice.target) counts[notice.target] = (counts[notice.target] ?? 0) + 1;
  }
  counts[notificationsHref] = count;

  return (
    <GroupedPortal
      title={title}
      guide={guide}
      home={home}
      groups={groups}
      counts={counts}
      homeCount={count}
      badgeLabel={(value) => (en ? `${value} unread notifications` : `${value} 則未讀通知`)}
      banner={(current) =>
        current && current.href !== notificationsHref ? (
          <NoticeBanner notices={notices.filter((notice) => notice.target === current.href)} en={en} />
        ) : null
      }
    >
      {children}
    </GroupedPortal>
  );
}
