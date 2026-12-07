"use client";

import { Button } from "@/components/ui/Button";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export default function AdminMerchantsPage() {
  const { locale } = useLocale();
  const en = locale === "en";
  const rows = en ? ["Hinata Select", "Night Bookshop"] : ["日向選物店", "夜間書店"];

  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">
        {en ? "Merchant review" : "商家審核與管理"}
      </h1>
      <div className="mt-8 space-y-4">
        {rows.map((name) => (
          <div
            key={name}
            className="flex flex-col justify-between gap-3 border-t border-brand-deep/15 py-4 sm:flex-row sm:items-center"
          >
            <p className="font-serif text-lg text-brand-deep">{name}</p>
            <div className="flex gap-2">
              <Button variant="secondary" className="px-3 py-1.5 text-xs">
                {en ? "Reject" : "拒絕"}
              </Button>
              <Button className="px-3 py-1.5 text-xs">
                {en ? "Approve" : "核准合作"}
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
