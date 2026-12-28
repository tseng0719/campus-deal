"use client";

import Link from "next/link";
import { requestPasswordReset } from "@/app/auth/actions";
import { AuthForm } from "@/components/auth/AuthForm";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export function ForgotPasswordForm({ linkExpired }: { linkExpired: boolean }) {
  const { locale, t } = useLocale();
  const en = locale === "en";

  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <h1 className="font-serif text-3xl text-brand-deep">{en ? "Forgot password" : "忘記密碼"}</h1>
      <p className="mt-3 text-sm leading-7 text-brand-deep/65">
        {en
          ? "Enter your registered email. We will send a link to set a new password."
          : "輸入註冊時使用的電子郵件，我們會寄出設定新密碼的連結。"}
      </p>
      {linkExpired ? (
        <p className="mt-4 bg-brand-peach/50 px-3 py-2 text-sm text-brand-deep">
          {en ? "The reset link is invalid or has expired. Request a new one." : "重設連結無效或已過期，請重新申請。"}
        </p>
      ) : null}
      <AuthForm action={requestPasswordReset} submitLabel={en ? "Send reset link" : "寄出重設連結"}>
        <label className="block text-sm">
          {t.email}
          <input name="email" type="email" required autoComplete="email" className="field-input" />
        </label>
      </AuthForm>
      <p className="mt-6 text-sm">
        <Link href="/login" className="text-brand-teal">
          {en ? "Back to log in" : "返回登入"}
        </Link>
      </p>
    </div>
  );
}
