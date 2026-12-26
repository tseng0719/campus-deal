"use client";

import Link from "next/link";
import { AuthForm } from "@/components/auth/AuthForm";
import { DemoAccounts } from "@/components/auth/DemoAccounts";
import { signIn } from "@/app/auth/actions";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export function LoginView({ nextPath = "" }: { nextPath?: string }) {
  const { t } = useLocale();

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col justify-center px-4 py-12">
      <div className="p-2 md:p-4">
      <p className="font-serif text-sm tracking-[0.14em] text-brand-teal">
        {t.welcomeBack}
      </p>
      <h1 className="magazine-title mt-2 text-3xl">{t.loginTitle}</h1>
      <p className="mt-3 text-base leading-7 text-brand-deep/65">{t.loginDesc}</p>

      <DemoAccounts />

      <AuthForm action={signIn} submitLabel={t.login}>
        {nextPath ? <input type="hidden" name="next" value={nextPath} /> : null}
        <label className="block text-base text-brand-deep/80">
          {t.email}
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            className="field-input"
            placeholder="you@example.com"
          />
        </label>
        <label className="block text-base text-brand-deep/80">
          {t.password}
          <input
            name="password"
            type="password"
            required
            autoComplete="current-password"
            className="field-input"
            placeholder="••••••••"
          />
        </label>
      </AuthForm>

      <div className="mt-8 space-y-3 border-t border-brand-deep/10 pt-6 text-base text-brand-deep/70">
        <p>{t.noAccount}</p>
        <div className="flex flex-col gap-2">
          <Link href="/register/student" className="hover:text-brand-teal">
            {t.registerStudent}
          </Link>
          <Link href="/register/merchant" className="hover:text-brand-teal">
            {t.applyMerchantLink}
          </Link>
        </div>
      </div>
      </div>
    </div>
  );
}
