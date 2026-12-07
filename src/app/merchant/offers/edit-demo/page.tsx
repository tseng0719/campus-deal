"use client";

import { Button } from "@/components/ui/Button";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export default function EditOfferDemoPage() {
  const { locale } = useLocale();
  const en = locale === "en";

  return (
    <div className="max-w-xl">
      <h1 className="font-serif text-3xl text-brand-deep">
        {en ? "Edit offer" : "編輯優惠"}
      </h1>
      <p className="mt-2 text-sm text-brand-deep/60">
        {en
          ? "Sample: weekday pour-over latte, 2nd cup half off"
          : "範例頁：平日手沖拿鐵第二杯半價"}
      </p>
      <form className="mt-8 space-y-4">
        <label className="block text-sm">
          {en ? "Title" : "優惠標題"}
          <input
            defaultValue={
              en ? "Weekday pour-over latte, 2nd cup half off" : "平日手沖拿鐵第二杯半價"
            }
            className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5"
          />
        </label>
        <label className="block text-sm">
          {en ? "Quantity" : "發放數量"}
          <input
            type="number"
            defaultValue={300}
            className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5"
          />
        </label>
        <Button type="submit">{en ? "Update and resubmit" : "更新並送審"}</Button>
      </form>
    </div>
  );
}
