"use client";

import Image from "next/image";
import Link from "next/link";
import { categories } from "@/data/mock";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { localizeCategoryName } from "@/lib/i18n/localize";
import { iconForCategorySlug } from "@/lib/illustrations";

export function CategoryNav() {
  const { locale, t } = useLocale();

  return (
    <section className="bg-brand-cream">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 pb-12 pt-10 md:flex-row md:items-center md:gap-10 md:px-6 md:pb-16 md:pt-12">
        <div className="shrink-0">
          <h2 className="magazine-title text-3xl">{t.exploreOffers}</h2>
          <span className="magazine-underline" />
        </div>
        <div className="flex min-w-0 flex-1 gap-5 overflow-x-auto pb-2 md:justify-between md:overflow-visible">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/offers?category=${category.slug}`}
              className="group flex w-[5.4rem] shrink-0 flex-col items-center text-center md:w-auto"
            >
              <span className="relative mb-2 block h-[4.6rem] w-[4.6rem] md:h-20 md:w-20">
                <Image
                  src={iconForCategorySlug(category.slug)}
                  alt=""
                  fill
                  className="object-contain transition-transform duration-300 group-hover:-translate-y-0.5"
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
