"use client";

import Link from "next/link";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { categories, merchants } from "@/data/mock";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { localizeCategoryName, localizeMerchant } from "@/lib/i18n/localize";

export default function MerchantsPage() {
  const { locale, t } = useLocale();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:px-6 md:py-16">
      <SectionHeading
        eyebrow="MERCHANTS"
        title={t.merchantsTitle}
        description={t.merchantsDesc}
      />

      <div className="grid gap-8 md:grid-cols-2">
        {merchants.map((merchant, index) => {
          const category = categories.find((c) => c.id === merchant.categoryId);
          const m = localizeMerchant(merchant, locale);
          return (
            <Link
              key={merchant.id}
              href={`/merchants/${merchant.slug}`}
              className={`group border border-brand-deep/10 p-6 transition-colors hover:border-brand-deep/30 md:p-8 ${
                index % 3 === 0 ? "bg-[#F3EFE3]" : "bg-brand-cream"
              }`}
            >
              <div className="flex items-start gap-4">
                <div
                  className="flex h-14 w-14 shrink-0 items-center justify-center font-serif text-xl text-brand-cream"
                  style={{ backgroundColor: merchant.accent }}
                >
                  {merchant.logoInitials}
                </div>
                <div>
                  <p className="text-sm tracking-[0.14em] text-brand-teal">
                    {category
                      ? localizeCategoryName(category, locale)
                      : ""}{" "}
                    · {merchant.city}
                  </p>
                  <h2 className="mt-1 font-serif text-2xl text-brand-deep group-hover:text-brand-teal">
                    {m.name}
                  </h2>
                  <p className="mt-3 text-base leading-7 text-brand-deep/70">
                    {m.short}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {merchant.tags.map((tag) => (
                      <span
                        key={tag}
                        className="bg-brand-butter/40 px-2 py-0.5 text-sm text-brand-deep"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
