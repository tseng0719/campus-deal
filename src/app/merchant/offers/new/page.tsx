"use client";

import { Button } from "@/components/ui/Button";
import { categories, universities } from "@/data/mock";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export default function NewOfferPage() {
  const { locale } = useLocale();
  const en = locale === "en";

  return (
    <div className="max-w-xl">
      <h1 className="font-serif text-3xl text-brand-deep">
        {en ? "New offer" : "新增優惠"}
      </h1>
      <form className="mt-8 space-y-4">
        <label className="block text-sm">
          {en ? "Title" : "優惠標題"}
          <input className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5" />
        </label>
        <label className="block text-sm">
          {en ? "Category" : "分類"}
          <select className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5">
            {categories.map((c) => (
              <option key={c.id}>{en ? c.nameEn : c.nameZh}</option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          {en ? "Discount label" : "折扣標示"}
          <input
            placeholder={en ? "e.g. 2nd cup half off" : "例如：第二杯半價"}
            className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5"
          />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">
            {en ? "Starts" : "開始日"}
            <input type="date" className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5" />
          </label>
          <label className="block text-sm">
            {en ? "Ends" : "結束日"}
            <input type="date" className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5" />
          </label>
        </div>
        <label className="block text-sm">
          {en ? "Quantity" : "發放數量"}
          <input type="number" className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5" />
        </label>
        <fieldset className="text-sm">
          <legend className="mb-2">{en ? "Campuses" : "適用學校"}</legend>
          <div className="space-y-2">
            {universities.map((u) => (
              <label key={u.id} className="flex items-center gap-2">
                <input type="checkbox" /> {en ? u.nameEn : u.nameZh}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="block text-sm">
          {en ? "Description" : "活動說明"}
          <textarea rows={4} className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5" />
        </label>
        <div className="flex gap-3">
          <Button type="submit" variant="secondary">
            {en ? "Save draft" : "儲存草稿"}
          </Button>
          <Button type="submit">{en ? "Submit for review" : "提交審核"}</Button>
        </div>
      </form>
    </div>
  );
}
