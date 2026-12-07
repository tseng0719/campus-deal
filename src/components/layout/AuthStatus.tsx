"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { signOut } from "@/app/auth/actions";
import { createClient } from "@/lib/supabase/client";
import { useLocale } from "@/lib/i18n/LocaleProvider";

type ProfileInfo = {
  role: string;
  displayName: string;
  schoolName: string;
  schoolNameEn: string;
};

export function AuthStatus() {
  const { locale, t } = useLocale();
  const [profile, setProfile] = useState<ProfileInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();

    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setProfile(null);
        setLoading(false);
        return;
      }

      const { data } = await supabase
        .from("profiles")
        .select("role, display_name, university_id")
        .eq("id", user.id)
        .maybeSingle();

      if (data) {
        const { data: school } = data.university_id
          ? await supabase
              .from("universities")
              .select("name_zh, name_en")
              .eq("id", data.university_id)
              .maybeSingle()
          : { data: null };
        setProfile({
          role: data.role,
          displayName: data.display_name,
          schoolName: school?.name_zh ?? "",
          schoolNameEn: school?.name_en ?? "",
        });
      } else {
        setProfile({
          role: "student",
          displayName: user.email ?? (locale === "en" ? "Member" : "會員"),
          schoolName: "",
          schoolNameEn: "",
        });
      }
      setLoading(false);
    }

    load();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      load();
    });

    return () => subscription.unsubscribe();
  }, [locale]);

  if (loading) {
    return (
      <span className="hidden text-base text-brand-deep/40 sm:inline">…</span>
    );
  }

  if (!profile) {
    return (
      <Link
        href="/login"
        className="hidden whitespace-nowrap border border-brand-deep/25 px-3 py-1.5 text-sm text-brand-deep transition-colors hover:border-brand-deep hover:bg-brand-deep hover:text-brand-cream sm:inline-flex"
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
    <div className="hidden items-center gap-3 sm:flex">
      <Link href={portal.href} className="text-base text-brand-deep hover:text-brand-teal">
        {profile.displayName} · {portal.label}
      </Link>
      <form action={signOut}>
        <button
          type="submit"
          className="border border-brand-deep/25 px-3 py-1.5 text-base text-brand-deep hover:border-brand-deep"
        >
          {t.logout}
        </button>
      </form>
    </div>
  );
}
