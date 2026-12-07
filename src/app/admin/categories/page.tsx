"use client";

import { categories } from "@/data/mock";
import { useLocale } from "@/lib/i18n/LocaleProvider";

const descriptionEn: Record<string, string> = {
  food: "Coffee, light meals, and restaurants near campus",
  fashion: "Clothes, accessories, and everyday picks",
  leisure: "Films, exhibitions, and weekend plans",
  tech: "Software, devices, and study tools",
  travel: "Transit, stays, and weekend trips",
  life: "Laundry, care, and daily services",
  learning: "Education licenses, study software, and student plans",
};

export default function AdminCategoriesPage() {
  const { locale } = useLocale();
  const en = locale === "en";

  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">
        {en ? "Categories" : "分類管理"}
      </h1>
      <ul className="mt-8 space-y-3">
        {categories.map((c) => (
          <li key={c.id} className="border-t border-brand-deep/15 pt-3">
            <p className="font-serif text-lg text-brand-deep">
              {en ? c.nameEn : c.nameZh}
            </p>
            <p className="text-sm text-brand-deep/60">
              {en ? descriptionEn[c.slug] || c.descriptionZh : c.descriptionZh}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
