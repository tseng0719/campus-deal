"use client";

import { Button } from "@/components/ui/Button";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export default function AdminOffersPage() {
  const { locale } = useLocale();
  const en = locale === "en";
  const rows = en
    ? ["Study-day set", "Spring extra discount"]
    : ["讀書日套餐", "春季單品加碼"];

  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">
        {en ? "Partner offer review" : "優惠審核與管理"}
      </h1>
      <div className="mt-8 space-y-4">
        {rows.map((title) => (
          <div
            key={title}
            className="flex flex-col justify-between gap-3 border-t border-brand-deep/15 py-4 sm:flex-row sm:items-center"
          >
            <p className="font-serif text-lg text-brand-deep">{title}</p>
            <div className="flex gap-2">
              <Button variant="secondary" className="px-3 py-1.5 text-xs">
                {en ? "Unpublish" : "下架"}
              </Button>
              <Button className="px-3 py-1.5 text-xs">
                {en ? "Approve" : "通過上架"}
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
