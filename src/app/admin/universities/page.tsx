"use client";

import { universities } from "@/data/mock";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { localizePlace } from "@/lib/i18n/localize";

export default function AdminUniversitiesPage() {
  const { locale } = useLocale();
  const en = locale === "en";

  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">
        {en ? "Schools" : "學校管理"}
      </h1>
      <ul className="mt-8 space-y-3">
        {universities.map((u) => (
          <li key={u.id} className="border-t border-brand-deep/15 pt-3 text-sm">
            <span className="font-serif text-lg text-brand-deep">
              {en ? u.nameEn : u.nameZh}
            </span>
            <span className="ml-3 text-brand-deep/55">
              {localizePlace(u.city, locale)} · {en ? u.nameZh : u.nameEn}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
