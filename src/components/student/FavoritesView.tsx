"use client";

import Link from "next/link";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export function FavoritesView({
  items,
}: {
  items: {
    id: string;
    href: string;
    name: string;
    label: string;
    nameEn?: string;
    labelEn?: string;
  }[];
}) {
  const { locale } = useLocale();
  const en = locale === "en";

  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">
        {en ? "Saved resources" : "我的收藏"}
      </h1>
      <p className="mt-2 text-sm text-brand-deep/60">
        {en
          ? "Campus benefits you saved. Reading them does not require student verification."
          : "這裡保存你收藏的校園福利。閱讀不需要驗證身分。"}
      </p>
      <div className="mt-8 space-y-4">
        {items.map((item) => (
          <Link
            key={item.id}
            href={item.href}
            className="block border-t border-brand-deep/15 py-4 hover:text-brand-teal"
          >
            <p className="font-serif text-lg">
              {en ? item.nameEn || item.name : item.name}
            </p>
            <p className="mt-1 text-sm text-brand-deep/60">
              {en ? item.labelEn || item.label : item.label}
            </p>
          </Link>
        ))}
        {!items.length ? (
          <p className="text-sm text-brand-deep/60">
            {en ? "No saved campus benefits yet." : "尚未收藏校園福利。"}
          </p>
        ) : null}
      </div>
    </div>
  );
}
