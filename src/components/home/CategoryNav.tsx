"use client";

import Image from "next/image";
import Link from "next/link";
import { categories } from "@/data/mock";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { localizeCategoryName } from "@/lib/i18n/localize";
import { illustrationForCategorySlug } from "@/lib/illustrations";

const categoryDescEn: Record<string, string> = {
  food: "Coffee, bites, and nearby restaurants",
  fashion: "Outfits, accessories, and daily picks",
  leisure: "Movies, exhibitions, and weekends",
  tech: "Software, devices, and study tools",
  travel: "Transit, trips, and short getaways",
  life: "Laundry, beauty, and daily services",
  learning: "Dev tools, education software, and learning resources",
};

export function CategoryNav() {
  const { locale, t } = useLocale();

  return (
    <section className="bg-brand-deep text-brand-cream">
      <div className="mx-auto max-w-6xl px-4 py-12 md:px-6 md:py-16">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-brand-butter">CATEGORIES</p>
            <h2 className="mt-2 font-serif text-3xl text-brand-cream md:text-4xl">
              {t.categories}
            </h2>
          </div>
          <Link
            href="/offers"
            className="shrink-0 whitespace-nowrap border border-brand-butter px-3 py-1.5 text-base text-brand-butter transition-colors hover:bg-brand-butter hover:text-brand-deep"
          >
            {t.allOffers}
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7">
          {categories.map((category, index) => (
            <Link
              key={category.id}
              href={`/offers?category=${category.slug}`}
              className="group text-center"
            >
              <div
                className={`relative mx-auto mb-3 aspect-[4/3] w-full overflow-hidden ${
                  index % 3 === 0
                    ? "bg-brand-coral/30"
                    : index % 3 === 1
                      ? "bg-brand-butter/25"
                      : "bg-brand-teal/40"
                }`}
              >
                <Image
                  src={illustrationForCategorySlug(category.slug)}
                  alt={localizeCategoryName(category, locale)}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  sizes="160px"
                />
              </div>
              <p className="whitespace-nowrap text-base text-brand-cream">
                {localizeCategoryName(category, locale)}
              </p>
              <p className="mt-1 hidden text-sm leading-5 text-brand-cream/65 sm:line-clamp-2 sm:block">
                {locale === "en"
                  ? categoryDescEn[category.slug] ?? category.descriptionZh
                  : category.descriptionZh}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
