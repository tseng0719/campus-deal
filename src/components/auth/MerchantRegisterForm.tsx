"use client";

import Link from "next/link";
import { AuthForm } from "@/components/auth/AuthForm";
import { signUpMerchant } from "@/app/auth/actions";
import { useLocale } from "@/lib/i18n/LocaleProvider";

type CategoryOption = {
  id: string;
  nameZh: string;
  nameEn: string;
};

export function MerchantRegisterForm({ categories }: { categories: CategoryOption[] }) {
  const { locale, t } = useLocale();
  const en = locale === "en";

  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <p className="font-serif text-sm tracking-[0.18em] text-brand-teal">MERCHANT</p>
      <h1 className="mt-2 font-serif text-3xl text-brand-deep">
        {en ? "Apply as a merchant" : "商家合作申請"}
      </h1>
      <p className="mt-3 text-sm leading-7 text-brand-deep/65">
        {en
          ? "Submit your shop details. You can create offers after the platform approves the application."
          : "填寫商家資料並提交申請，通過平台審核後即可建立與發布優惠。"}
      </p>

      <AuthForm action={signUpMerchant} submitLabel={en ? "Submit application" : "提交合作申請"}>
        <label className="block text-sm">
          {en ? "Shop name" : "商家名稱"}
          <input
            name="merchant_name"
            required
            className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5 outline-none focus:border-brand-teal"
          />
        </label>
        <label className="block text-sm">
          {en ? "Contact email" : "聯絡人電子郵件"}
          <input
            name="email"
            type="email"
            required
            className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5 outline-none focus:border-brand-teal"
          />
        </label>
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
        <label className="block text-sm">
          {en ? "Category" : "經營類別"}
          <select
            name="category_id"
            className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5 outline-none focus:border-brand-teal"
          >
            <option value="">{en ? "Select" : "請選擇"}</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {en ? c.nameEn || c.nameZh : c.nameZh}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          {en ? "Address or service area" : "店址／服務範圍"}
          <input
            name="address"
            className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5 outline-none focus:border-brand-teal"
          />
        </label>
        <label className="block text-sm">
          {en ? "About the shop" : "簡介"}
          <textarea
            name="description"
            rows={4}
            className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5 outline-none focus:border-brand-teal"
          />
        </label>
      </AuthForm>

      <p className="mt-6 text-sm text-brand-deep/65">
        {en ? "Already have a merchant account?" : "已有商家帳號？"}
        <Link href="/login" className="ml-2 text-brand-teal">
          {en ? "Log in" : "前往登入"}
        </Link>
      </p>
    </div>
  );
}
