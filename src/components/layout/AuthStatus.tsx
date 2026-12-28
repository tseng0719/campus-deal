"use client";

import { Bell } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { signOut } from "@/app/auth/actions";
import { QueueBadge, queueTotal, resetAdminQueue, useAdminQueue } from "@/components/admin/AdminQueue";
import {
  resetUnreadNotifications,
  UnreadBadge,
  useUnreadNotifications,
} from "@/components/student/UnreadBadge";
import type { AuthProfile } from "@/lib/auth-profile";
import { createClient } from "@/lib/supabase/client";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { presentText } from "@/lib/i18n/to-english";
import { isAdminRole, normalizeRole, portalHome } from "@/lib/roles";

export function AuthStatus({ initialProfile }: { initialProfile: AuthProfile | null }) {
  const { locale, t } = useLocale();
  const [profile, setProfile] = useState<AuthProfile | null>(initialProfile);
  const requestId = useRef(0);
  const hasInbox = profile?.role === "student" || profile?.role === "merchant";
  const unread = useUnreadNotifications(profile?.unread ?? 0, hasInbox);
  const isAdmin = isAdminRole(profile?.role);
  const adminQueue = useAdminQueue(null, isAdmin);
  const pending = queueTotal(adminQueue);
  const pendingHref = adminQueue.find((item) => item.count > 0)?.href ?? portalHome(profile?.role);

  useEffect(() => {
    setProfile(initialProfile);
  }, [initialProfile]);

  useEffect(() => {
    const supabase = createClient();

    async function load() {
      const current = ++requestId.current;
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (current !== requestId.current) return;

      if (!user) {
        // Keep the server-rendered session if the browser client cannot
        // read cookies yet. SIGNED_OUT is the only client event that logs out.
        return;
      }

      const { data } = await supabase
        .from("profiles")
        .select("role, display_name, university_id")
        .eq("id", user.id)
        .maybeSingle();
      if (current !== requestId.current) return;

      const { data: school } = data?.university_id
        ? await supabase
            .from("universities")
            .select("name_zh, name_en")
            .eq("id", data.university_id)
            .maybeSingle()
        : { data: null };
      if (current !== requestId.current) return;

      setProfile((previous) => ({
        role: normalizeRole(data?.role ?? "student", data?.university_id) ?? "student",
        displayName: data?.display_name || user.email || (locale === "en" ? "Member" : "會員"),
        schoolName: school?.name_zh ?? "",
        schoolNameEn: school?.name_en ?? "",
        unread: previous?.unread ?? 0,
      }));
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        requestId.current += 1;
        resetUnreadNotifications();
        resetAdminQueue();
        setProfile(null);
        return;
      }
      if (event === "SIGNED_IN" || event === "TOKEN_REFRESHED" || event === "USER_UPDATED") {
        void load();
      }
    });

    return () => subscription.unsubscribe();
  }, [locale]);

  if (!profile) {
    return (
      <Link
        href="/login"
        className="inline-flex whitespace-nowrap rounded-full bg-brand-sage px-4 py-1.5 text-sm font-medium text-brand-deep transition-colors hover:bg-brand-sage/80"
      >
        {t.loginRegister}
      </Link>
    );
  }

  const portal =
    profile.role === "super_admin"
      ? { href: portalHome(profile.role), label: locale === "en" ? "Super admin" : "最高管理員" }
      : isAdmin
      ? {
          href: portalHome(profile.role),
          label: profile.schoolName
            ? locale === "en"
              ? `${presentText(locale, profile.schoolName, profile.schoolNameEn)} admin`
              : `${profile.schoolName}管理員`
            : t.adminPortal,
        }
      : profile.role === "merchant"
        ? { href: "/merchant", label: t.merchantPortal }
        : { href: "/student", label: t.memberCenter };

  return (
    <div className="flex min-w-0 items-center gap-2 sm:gap-3">
      <Link href={portal.href} className="min-w-0 max-w-[7.5rem] truncate text-sm font-medium text-brand-deep hover:text-brand-teal sm:max-w-none sm:text-base">
        {presentText(locale, profile.displayName) === portal.label
          ? portal.label
          : `${presentText(locale, profile.displayName)} · ${portal.label}`}
      </Link>
      {hasInbox ? (
        <Link
          href={`${portal.href}/notifications`}
          className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-brand-deep hover:bg-brand-sage/20"
          aria-label={
            locale === "en"
              ? unread
                ? `Notifications, ${unread} unread`
                : "Notifications"
              : unread
                ? `通知，${unread} 則未讀`
                : "通知"
          }
        >
          <Bell className="h-5 w-5" aria-hidden />
          <UnreadBadge
            count={unread}
            en={locale === "en"}
            className="absolute -right-1.5 -top-1"
          />
        </Link>
      ) : null}
      {isAdmin ? (
        <Link
          href={pendingHref}
          className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-brand-deep hover:bg-brand-sage/20"
          aria-label={
            locale === "en"
              ? pending
                ? `${pending} items to review`
                : "No items to review"
              : pending
                ? `待處理通知，${pending} 件`
                : "目前沒有待處理項目"
          }
        >
          <Bell className="h-5 w-5" aria-hidden />
          <QueueBadge count={pending} en={locale === "en"} className="absolute -right-1.5 -top-1" />
        </Link>
      ) : null}
      <form action={signOut} className="shrink-0 max-sm:[[data-auth-compact]_&]:hidden">
        <button
          type="submit"
          className="whitespace-nowrap rounded-full bg-brand-sage/20 px-3 py-1.5 text-sm text-brand-deep hover:bg-brand-sage/35 sm:text-base"
        >
          {t.logout}
        </button>
      </form>
    </div>
  );
}
