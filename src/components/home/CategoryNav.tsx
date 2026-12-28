"use client";

import Image from "next/image";
import Link from "next/link";
import { categories } from "@/data/mock";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { localizeCategoryName } from "@/lib/i18n/localize";
import { iconForCategorySlug } from "@/lib/illustrations";

export function CategoryNav({ photos = {} }: { photos?: Record<string, string> }) {
  const { locale, t } = useLocale();

  return (
    <section className="bg-brand-cream">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 pb-12 pt-10 md:px-6 md:pb-16 md:pt-12 lg:flex-row lg:items-center lg:gap-10">
        <div className="shrink-0">
          <h2 className="magazine-title text-3xl">{t.exploreOffers}</h2>
          <span className="magazine-underline" />
        </div>
        <div className="grid min-w-0 flex-1 grid-cols-4 gap-x-2 gap-y-5 sm:grid-cols-7 sm:gap-x-3">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/offers?category=${category.slug}`}
              className="group flex min-w-0 flex-col items-center text-center"
            >
              <span
                className={`relative mb-2 block aspect-square w-full max-w-16 lg:max-w-20 ${
                  photos[category.slug] ? "overflow-hidden rounded-full" : ""
                }`}
              >
                <Image
                  src={photos[category.slug] || iconForCategorySlug(category.slug)}
                  alt=""
                  fill
                  unoptimized={Boolean(photos[category.slug])}
                  className={`${photos[category.slug] ? "object-cover" : "object-contain"} transition-transform duration-300 group-hover:-translate-y-0.5`}
                  sizes="80px"
                />
              </span>
              <p className="text-sm leading-5 text-brand-deep">
                {localizeCategoryName(category, locale)}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
