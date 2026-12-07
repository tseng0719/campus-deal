"use client";

import { Button } from "@/components/ui/Button";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export default function AdminVerificationsPage() {
  const { locale } = useLocale();
  const en = locale === "en";
  const rows = en
    ? ["Yu · National Taiwan University", "Zhe · National Tsing Hua University"]
    : ["小榆 · 國立臺灣大學", "阿哲 · 國立清華大學"];

  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">
        {en ? "Student verification review" : "學生身分審核"}
      </h1>
      <div className="mt-8 space-y-4">
        {rows.map((item) => (
          <div
            key={item}
            className="flex flex-col justify-between gap-3 border-t border-brand-deep/15 py-4 sm:flex-row sm:items-center"
          >
            <p className="font-serif text-lg text-brand-deep">{item}</p>
            <div className="flex gap-2">
              <Button variant="secondary" className="px-3 py-1.5 text-xs">
                {en ? "Return" : "退回"}
              </Button>
              <Button className="px-3 py-1.5 text-xs">{en ? "Approve" : "通過"}</Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
