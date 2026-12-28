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
      <div className="p-2 md:p-4">
      <p className="font-serif text-sm tracking-[0.18em] text-brand-teal">MERCHANT</p>
      <h1 className="mt-2 font-serif text-3xl text-brand-deep">
        {en ? "Apply as a merchant" : "商家合作申請"}
      </h1>
      <p className="mt-3 text-sm leading-7 text-brand-deep/65">
        {en
          ? "Submit your shop details once. After the platform approves the application, you can create offers for any school."
          : "填寫商家資料並提交申請，由平台統一審核一次。通過後即可為各校學生建立優惠。"}
      </p>

      <AuthForm action={signUpMerchant} submitLabel={en ? "Submit application" : "提交合作申請"}>
        <label className="block text-sm">
          {en ? "Shop name" : "商家名稱"}
          <input
            name="merchant_name"
            required
            className="field-input"
          />
        </label>
        <label className="block text-sm">
          {en ? "Contact email" : "聯絡人電子郵件"}
          <input
            name="email"
            type="email"
            required
            className="field-input"
          />
        </label>
        <label className="block text-sm">
          {t.password}
          <input
            name="password"
            type="password"
            required
            minLength={6}
            className="field-input"
          />
        </label>
        <label className="block text-sm">
          {en ? "Category" : "經營類別"}
          <select
            name="category_id"
            className="field-input"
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
            className="field-input"
          />
        </label>
        <label className="block text-sm">
          {en ? "About the shop" : "簡介"}
          <textarea
            name="description"
            rows={3}
            maxLength={600}
            className="field-input"
          />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">
            {en ? "Contact person" : "聯絡人姓名"}
            <input name="contact_name" required maxLength={60} className="field-input" />
          </label>
          <label className="block text-sm">
            {en ? "Contact phone" : "聯絡電話"}
            <input name="contact_phone" type="tel" required maxLength={40} className="field-input" />
          </label>
        </div>
        <label className="block text-sm">
          {en ? "Partnership proposal" : "合作申請說明"}
          <textarea
            name="application_note"
            rows={3}
            required
            maxLength={600}
            placeholder={en ? "What student offers would you like to provide?" : "請說明預計提供的學生優惠內容"}
            className="field-input"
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
    </div>
  );
}
