"use client";

import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { useLocale } from "@/lib/i18n/LocaleProvider";

const rows = [
  {
    title: "平日手沖拿鐵第二杯半價",
    titleEn: "Weekday pour-over latte, 2nd cup half off",
    status: "已上架",
    statusEn: "Published",
    claimed: 186,
  },
  {
    title: "季節甜點會員日 9 折",
    titleEn: "Seasonal dessert member day, 10% off",
    status: "審核中",
    statusEn: "In review",
    claimed: 88,
  },
  {
    title: "讀書日套餐",
    titleEn: "Study-day set",
    status: "草稿",
    statusEn: "Draft",
    claimed: 0,
  },
];

export default function MerchantOffersPage() {
  const { locale } = useLocale();
  const en = locale === "en";

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-serif text-3xl text-brand-deep">
          {en ? "Offers" : "優惠活動列表"}
        </h1>
        <Button href="/merchant/offers/new">{en ? "New offer" : "新增優惠"}</Button>
      </div>
      <div className="mt-8 space-y-4">
        {rows.map((row) => (
          <div
            key={row.title}
            className="flex flex-col justify-between gap-2 border-t border-brand-deep/15 py-4 sm:flex-row sm:items-center"
          >
            <div>
              <p className="font-serif text-lg text-brand-deep">
                {en ? row.titleEn : row.title}
              </p>
              <p className="text-sm text-brand-deep/60">
                {en ? "Claimed" : "已領取"} {row.claimed}
              </p>
            </div>
            <div className="flex items-center gap-4 text-sm">
              <span>{en ? row.statusEn : row.status}</span>
              <Link href="/merchant/offers/edit-demo" className="text-brand-teal">
                {en ? "Edit" : "編輯"}
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
