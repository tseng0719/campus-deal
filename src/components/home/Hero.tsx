"use client";

import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export function Hero() {
  const { t } = useLocale();

  return (
    <section className="relative isolate min-h-[58svh] overflow-hidden bg-brand-cream md:min-h-[62svh]">
      <div className="absolute inset-0">
        <Image
          src="/brand/hero-bg.png"
          alt="Campus Deal"
          fill
          priority
          className="object-cover object-center"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-brand-cream/25 md:bg-brand-cream/10" />
      </div>

      <div className="relative mx-auto flex min-h-[58svh] max-w-6xl flex-col items-center justify-center px-4 py-14 text-center md:min-h-[62svh] md:px-6 md:py-16">
        <div className="animate-fade-up w-full max-w-[14rem] sm:max-w-xs md:max-w-[42%] lg:max-w-[46%]">
          <div className="relative mx-auto aspect-[3/1] w-full">
            <Image
              src="/brand/logo.png"
              alt="Campus Deal"
              fill
              priority
              className="object-contain"
              sizes="(max-width: 768px) 70vw, 42vw"
            />
          </div>
        </div>

        <div className="animate-fade-up-delay mt-5 max-w-2xl space-y-3 md:mt-6">
          <p className="font-serif text-3xl leading-tight text-brand-ink md:text-5xl">
            {t.brandTagline}
          </p>
          <p className="text-base font-medium text-brand-teal md:text-lg">
            {t.brandTaglineAlt}
          </p>
          <p className="mx-auto max-w-xl pt-1 text-base leading-7 text-brand-muted md:text-lg md:leading-8">
            {t.heroIntro}
          </p>
        </div>

        <form
          action="/offers"
          method="get"
          className="animate-fade-up-delay-2 mt-7 flex w-full max-w-xl flex-col gap-3 sm:flex-row"
        >
          <input
            name="q"
            type="search"
            placeholder={t.searchPlaceholder}
            className="min-w-0 flex-1 border-2 border-brand-deep/25 bg-brand-cream px-4 py-3 text-base text-brand-ink outline-none placeholder:text-brand-muted/70 focus:border-brand-deep"
          />
          <button
            type="submit"
            className="whitespace-nowrap bg-brand-deep px-6 py-3 text-base font-medium text-brand-cream transition-colors hover:bg-brand-teal"
          >
            {t.exploreOffers}
          </button>
        </form>

        <div className="animate-fade-up-delay-2 mt-4 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-center">
          <Button href="/campus-life" variant="secondary" className="px-6 text-base">
            {t.campusLife}
          </Button>
          <Button
            href="/register/student"
            variant="ghost"
            className="px-6 text-base"
          >
            {t.becomeStudent}
          </Button>
        </div>
      </div>
    </section>
  );
}
