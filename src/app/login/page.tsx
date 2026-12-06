"use client";

import Link from "next/link";
import { AuthForm } from "@/components/auth/AuthForm";
import { signIn } from "@/app/auth/actions";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export default function LoginPage() {
  const { t } = useLocale();

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-16">
      <p className="font-serif text-base tracking-[0.18em] text-brand-teal">
        {t.welcomeBack}
      </p>
      <h1 className="mt-2 font-serif text-3xl text-brand-deep">{t.loginTitle}</h1>
      <p className="mt-3 text-base leading-7 text-brand-deep/65">{t.loginDesc}</p>

      <AuthForm action={signIn} submitLabel={t.login}>
        <label className="block text-base text-brand-deep/80">
          {t.email}
          <input
            name="email"
            type="email"
            required
            className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5 outline-none focus:border-brand-teal"
            placeholder="student@gmail.com"
          />
        </label>
        <label className="block text-base text-brand-deep/80">
          {t.password}
          <input
            name="password"
            type="password"
            required
            className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5 outline-none focus:border-brand-teal"
            placeholder="••••••••"
          />
        </label>
      </AuthForm>

      <div className="mt-8 space-y-3 border-t border-brand-deep/10 pt-6 text-base text-brand-deep/70">
        <div className="bg-[#F3EFE3] px-4 py-3 text-sm leading-6 text-brand-deep/80">
          <p className="font-medium text-brand-deep">{t.demoAccounts}</p>
          <p>student@gmail.com</p>
          <p>merchant@gmail.com</p>
          <p>admin@gmail.com</p>
        </div>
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
  );
}
