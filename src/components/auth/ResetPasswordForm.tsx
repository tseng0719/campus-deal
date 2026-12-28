"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { updatePassword } from "@/app/auth/actions";
import { AuthForm } from "@/components/auth/AuthForm";
import { NewPasswordFields } from "@/components/auth/PasswordField";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { createClient } from "@/lib/supabase/client";

export function ResetPasswordForm({ signedIn }: { signedIn: boolean }) {
  const { locale } = useLocale();
  const en = locale === "en";
  const [ready, setReady] = useState(signedIn);
  const [checking, setChecking] = useState(!signedIn);

  useEffect(() => {
    if (signedIn) return;
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const accessToken = hash.get("access_token");
    const refreshToken = hash.get("refresh_token");
    const code = new URLSearchParams(window.location.search).get("code");
    const supabase = createClient();

    const finish = (ok: boolean) => {
      window.history.replaceState(null, "", "/reset-password");
      setReady(ok);
      setChecking(false);
    };

    if (accessToken && refreshToken && hash.get("type") === "recovery") {
      void supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken }).then(({ error }) => finish(!error));
      return;
    }
    if (code) {
      void supabase.auth.exchangeCodeForSession(code).then(({ error }) => finish(!error));
      return;
    }
    setChecking(false);
  }, [signedIn]);

  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <h1 className="font-serif text-3xl text-brand-deep">{en ? "Set a new password" : "設定新密碼"}</h1>
      {checking ? (
        <p className="mt-4 text-sm text-brand-muted">{en ? "Checking the reset link…" : "正在確認重設連結…"}</p>
      ) : ready ? (
        <AuthForm action={updatePassword} submitLabel={en ? "Update password" : "更新密碼"}>
          <NewPasswordFields confirmLabel={en ? "Confirm new password" : "再次輸入新密碼"} />
        </AuthForm>
      ) : (
        <p className="mt-4 bg-brand-peach/50 px-3 py-2 text-sm text-brand-deep">
          {en ? "Open the link in the reset email first." : "請先點擊重設信裡的連結，再設定新密碼。"}
        </p>
      )}
      <p className="mt-6 flex gap-4 text-sm">
        <Link href="/login" className="text-brand-teal">
          {en ? "Log in" : "前往登入"}
        </Link>
        <Link href="/forgot-password" className="text-brand-teal">
          {en ? "Request a new link" : "重新申請連結"}
        </Link>
      </p>
    </div>
  );
}
