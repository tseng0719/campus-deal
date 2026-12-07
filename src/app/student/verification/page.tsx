"use client";

import { Button } from "@/components/ui/Button";
import { universities } from "@/data/mock";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export default function StudentVerificationPage() {
  const { locale } = useLocale();
  const en = locale === "en";

  return (
    <div className="max-w-lg">
      <h1 className="font-serif text-3xl text-brand-deep">
        {en ? "Student verification" : "學生身分驗證"}
      </h1>
      <p className="mt-3 text-sm leading-7 text-brand-deep/65">
        {en
          ? "Upload a student ID or enrollment proof. Status can be unverified, pending, verified, or rejected. Only verified students can claim partner coupons."
          : "請上傳學生證或在學證明。狀態包含：未驗證、待審核、已驗證、審核未通過。僅已驗證學生可領券。"}
      </p>
      <div className="mt-6 border border-brand-apricot/40 bg-brand-peach/40 px-4 py-3 text-sm text-brand-deep">
        {en ? "Current status: pending (sample)" : "目前狀態：待審核（範例資料）"}
      </div>
      <form className="mt-8 space-y-4">
        <label className="block text-sm">
          {en ? "School" : "學校"}
          <select className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5">
            {universities.map((u) => (
              <option key={u.id}>{en ? u.nameEn : u.nameZh}</option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          {en ? "Department / year" : "科系／年級"}
          <input className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5" />
        </label>
        <label className="block text-sm">
          {en ? "Document" : "證明文件"}
          <input
            type="file"
            className="mt-1.5 block w-full text-sm text-brand-deep/70"
          />
        </label>
        <Button type="submit">{en ? "Submit for review" : "提交審核"}</Button>
      </form>
    </div>
  );
}
