"use client";

import Link from "next/link";
import { AuthForm } from "@/components/auth/AuthForm";
import { PasswordInput } from "@/components/auth/PasswordField";
import { DemoAccounts, loginPanel } from "@/components/auth/DemoAccounts";
import { signIn } from "@/app/auth/actions";
import { useLocale } from "@/lib/i18n/LocaleProvider";

const inputClass =
  "mt-1.5 w-full rounded-xl border border-brand-deep/20 bg-brand-cream/50 px-3.5 py-2.5 text-brand-ink outline-none transition-colors placeholder:text-brand-deep/35 focus:border-brand-teal focus:bg-brand-surface";

export function LoginView({ nextPath = "" }: { nextPath?: string }) {
  const { t, locale } = useLocale();

  const links = [
    { href: "/register/student", label: t.registerStudent },
    { href: "/register/merchant", label: t.applyMerchantLink },
    {
      href: "/register/school-admin",
      label: locale === "en" ? "School admin application →" : "學校管理員申請 →",
    },
  ];

  return (
    <div className="mx-auto min-h-[70vh] max-w-5xl px-4 py-10 md:py-14">
      <header className="max-w-2xl">
        <p className="font-serif text-sm tracking-[0.14em] text-brand-teal">{t.welcomeBack}</p>
        <h1 className="magazine-title mt-2 text-3xl">{t.loginTitle}</h1>
        <span className="magazine-underline" aria-hidden />
        <p className="mt-3 text-base leading-7 text-brand-muted">{t.loginDesc}</p>
      </header>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <DemoAccounts />

        <div className="space-y-5 lg:sticky lg:top-24">
          <section className={`${loginPanel} [&>form]:mt-5`}>
            <h2 className="font-serif text-xl text-brand-deep">
              {locale === "en" ? "Account login" : "帳號登入"}
            </h2>
            <AuthForm action={signIn} submitLabel={t.login}>
              {nextPath ? <input type="hidden" name="next" value={nextPath} /> : null}
              <label className="block text-sm font-medium text-brand-deep">
                {t.email}
                <input
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  className={inputClass}
                  placeholder="you@example.com"
                />
              </label>
              <PasswordInput
                name="password"
                label={t.password}
                autoComplete="current-password"
                className={inputClass}
              />
            </AuthForm>
            <p className="mt-3 text-right text-sm">
              <Link href="/forgot-password" className="text-brand-teal">
                {locale === "en" ? "Forgot password?" : "忘記密碼？"}
              </Link>
            </p>
          </section>

          <section className="rounded-2xl border border-brand-deep/10 bg-brand-surface/60 p-5 sm:p-6">
            <p className="text-sm font-medium text-brand-muted">{t.noAccount}</p>
            <div className="mt-3 flex flex-col gap-2">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="rounded-xl border border-brand-deep/10 bg-brand-surface px-4 py-2.5 text-sm font-medium text-brand-deep transition-colors hover:border-brand-teal/50 hover:bg-brand-sage/15"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
