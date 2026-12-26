"use client";

import Image from "next/image";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export function Hero() {
  const { t } = useLocale();

  return (
    <section className="relative bg-brand-cream">
      <div className="relative overflow-hidden bg-[#d7e6ea]">
        <div className="relative min-h-[22rem] md:min-h-[30rem]">
          <Image
            src="/campus-deal-assets/hero/campus-hero.png"
            alt=""
            fill
            preload
            className="object-cover object-[72%_center] md:object-center"
            sizes="100vw"
          />
          <div className="relative z-10 mx-auto flex min-h-[22rem] max-w-6xl items-center px-5 pb-24 pt-10 md:min-h-[30rem] md:px-8 md:pb-28">
            <div className="max-w-md">
              <h1 className="sr-only">Campus Deal</h1>
              <div className="w-[14.5rem] sm:w-[18rem] md:w-[22rem]">
                <BrandLogo preload />
              </div>
              <p className="mt-3 font-wenkai text-lg text-brand-deep md:text-xl">
                {t.brandTagline}
              </p>
              <span className="magazine-underline" />
            </div>
          </div>
          <svg
            className="absolute inset-x-0 bottom-0 z-10 h-16 w-full text-brand-cream md:h-24"
            viewBox="0 0 1440 120"
            preserveAspectRatio="none"
            aria-hidden
          >
            <path
              fill="currentColor"
              d="M0 62C180 118 340 18 540 52C760 90 920 16 1120 48C1260 70 1360 92 1440 58V120H0Z"
            />
          </svg>
        </div>
      </div>

      <div className="relative z-20 mx-auto -mt-10 max-w-xl px-4 md:-mt-14">
        <form
          action="/offers"
          method="get"
          className="flex items-center gap-2 rounded-full bg-brand-surface px-3 py-2"
        >
          <span aria-hidden className="pl-2 text-brand-muted">
            ⌕
          </span>
          <input
            name="q"
            type="search"
            placeholder={t.searchPlaceholder}
            className="min-w-0 flex-1 bg-transparent py-2 text-base text-brand-ink outline-none placeholder:text-brand-muted/70"
          />
          <button
            type="submit"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-sage text-brand-deep"
            aria-label={t.exploreOffers}
          >
            →
          </button>
        </form>
      </div>
    </section>
  );
}
