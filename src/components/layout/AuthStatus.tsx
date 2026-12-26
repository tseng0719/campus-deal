"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { signOut } from "@/app/auth/actions";
import type { AuthProfile } from "@/lib/auth-profile";
import { createClient } from "@/lib/supabase/client";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export function AuthStatus({ initialProfile }: { initialProfile: AuthProfile | null }) {
  const { locale, t } = useLocale();
  const [profile, setProfile] = useState<AuthProfile | null>(initialProfile);
  const requestId = useRef(0);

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

      setProfile({
        role: data?.role ?? "student",
        displayName: data?.display_name || user.email || (locale === "en" ? "Member" : "會員"),
        schoolName: school?.name_zh ?? "",
        schoolNameEn: school?.name_en ?? "",
      });
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        requestId.current += 1;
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
    profile.role === "admin"
      ? {
          href: "/admin",
          label: profile.schoolName
            ? locale === "en"
              ? `${profile.schoolNameEn || profile.schoolName} admin`
              : `${profile.schoolName}管理員`
            : t.adminPortal,
        }
      : profile.role === "merchant"
        ? { href: "/merchant", label: t.merchantPortal }
        : { href: "/student", label: t.memberCenter };

  return (
    <div className="flex items-center gap-2 sm:gap-3">
      <Link href={portal.href} className="max-w-[7.5rem] truncate text-sm font-medium text-brand-deep hover:text-brand-teal sm:max-w-none sm:text-base">
        {profile.displayName} · {portal.label}
      </Link>
      <form action={signOut}>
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
