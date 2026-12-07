"use client";

import Link from "next/link";
import { AuthForm } from "@/components/auth/AuthForm";
import { UniversitySelect } from "@/components/ui/UniversitySelect";
import { signUpStudent } from "@/app/auth/actions";
import { useLocale } from "@/lib/i18n/LocaleProvider";

type School = {
  id: string;
  nameZh: string;
  nameEn: string;
  region: string;
};

export function StudentRegisterForm({ universities }: { universities: School[] }) {
  const { locale, t } = useLocale();
  const en = locale === "en";

  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <p className="font-serif text-sm tracking-[0.14em] text-brand-teal">STUDENT</p>
      <h1 className="mt-2 font-serif text-3xl text-brand-deep">
        {en ? "Create a student account" : "註冊學生會員"}
      </h1>
      <p className="mt-3 text-sm leading-7 text-brand-deep/65">
        {en
          ? "After signing up, complete student verification before claiming partner coupons."
          : "建立帳號後，還需完成學生身分驗證，通過後才能領取平台合作優惠券。"}
      </p>

      <AuthForm
        action={signUpStudent}
        submitLabel={en ? "Create student account" : "建立學生帳號"}
      >
        <label className="block text-sm">
          {en ? "Display name" : "顯示名稱"}
          <input
            name="display_name"
            required
            className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5 outline-none focus:border-brand-teal"
          />
        </label>
        <label className="block text-sm">
          {t.email}
          <input
            name="email"
            type="email"
            required
            className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5 outline-none focus:border-brand-teal"
          />
        </label>
        <UniversitySelect universities={universities} required />
        <label className="block text-sm">
          {t.password}
          <input
            name="password"
            type="password"
            required
            minLength={6}
            className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5 outline-none focus:border-brand-teal"
          />
        </label>
      </AuthForm>

      <p className="mt-6 text-sm text-brand-deep/65">
        {en ? "Already have an account?" : "已有帳號？"}
        <Link href="/login" className="ml-2 text-brand-teal">
          {en ? "Log in" : "前往登入"}
        </Link>
      </p>
    </div>
  );
}
