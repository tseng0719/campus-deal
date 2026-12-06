"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AuthStatus } from "@/components/layout/AuthStatus";
import { navItems } from "@/data/mock";
import { localeLabels, type Locale } from "@/lib/i18n/config";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { cn } from "@/lib/utils";

export function Navbar() {
  const pathname = usePathname();
  const { locale, setLocale, t } = useLocale();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-brand-deep/10 bg-brand-cream/90 backdrop-blur-[2px]">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 md:px-6">
        <Link href="/" className="relative block h-10 w-[10.5rem] shrink-0 md:h-11 md:w-48">
          <Image
            src="/brand/logo.png"
            alt="Campus Deal"
            fill
            priority
            className="object-contain object-left"
            sizes="180px"
          />
        </Link>

        <nav className="hidden items-center gap-5 xl:gap-7 lg:flex">
          {navItems.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "whitespace-nowrap text-[0.95rem] text-brand-deep/75 transition-colors hover:text-brand-deep",
                  active &&
                    "text-brand-deep underline decoration-brand-apricot decoration-2 underline-offset-8",
                )}
              >
                {locale === "en" ? item.labelEn : item.labelZh}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <div className="hidden items-center gap-1 text-sm text-brand-deep/60 sm:flex">
            {(["zh-TW", "en"] as Locale[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLocale(code)}
                className={cn(
                  "whitespace-nowrap px-1.5 py-0.5 transition-colors",
                  locale === code ? "text-brand-deep" : "hover:text-brand-deep",
                )}
              >
                {localeLabels[code]}
              </button>
            ))}
          </div>
          <AuthStatus />
          <button
            type="button"
            className="inline-flex h-9 w-9 items-center justify-center border border-brand-deep/20 text-brand-deep lg:hidden"
            aria-label={t.openMenu}
            onClick={() => setOpen((v) => !v)}
          >
            <span className="sr-only">{t.openMenu}</span>
            <div className="space-y-1.5">
              <span className="block h-px w-4 bg-current" />
              <span className="block h-px w-4 bg-current" />
              <span className="block h-px w-3 bg-current" />
            </div>
          </button>
        </div>
      </div>

      {open ? (
        <div className="border-t border-brand-deep/10 bg-brand-cream px-4 py-4 lg:hidden">
          <div className="mb-3 flex gap-2 text-sm">
            {(["zh-TW", "en"] as Locale[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLocale(code)}
                className={cn(
                  "px-2 py-1 border",
                  locale === code
                    ? "border-brand-deep text-brand-deep"
                    : "border-brand-deep/20 text-brand-deep/60",
                )}
              >
                {localeLabels[code]}
              </button>
            ))}
          </div>
          <nav className="flex flex-col gap-3">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="py-1 text-base text-brand-deep"
              >
                {locale === "en" ? item.labelEn : item.labelZh}
              </Link>
            ))}
            <Link
              href="/login"
              onClick={() => setOpen(false)}
              className="mt-2 border border-brand-deep/20 px-3 py-2 text-center text-base text-brand-deep"
            >
              {t.loginRegister}
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
