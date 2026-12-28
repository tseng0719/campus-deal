"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { navItems } from "@/data/mock";
import { type Locale } from "@/lib/i18n/config";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { cn } from "@/lib/utils";

export function Navbar({ auth }: { auth: React.ReactNode }) {
  const pathname = usePathname();
  const { locale, setLocale, t } = useLocale();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-brand-cream/95">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 md:px-6">
        <Link href="/" className="block w-[8.5rem] shrink-0 sm:w-[10.5rem] md:w-44">
          <BrandLogo preload />
        </Link>

        <nav className="hidden items-center gap-6 lg:flex">
          {navItems.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "whitespace-nowrap text-[0.95rem] transition-colors",
                  active ? "text-brand-deep" : "text-brand-muted hover:text-brand-deep",
                )}
              >
                {locale === "en" ? item.labelEn : item.labelZh}
                {active ? <span className="magazine-underline mx-auto mt-1 w-10" /> : null}
              </Link>
            );
          })}
        </nav>

        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <div className="hidden items-center gap-1 text-xs sm:flex" data-keep-locale>
            {(["zh-TW", "en"] as Locale[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLocale(code)}
                className={cn(
                  "rounded-full px-2.5 py-1 transition-colors",
                  locale === code
                    ? "bg-brand-sage/35 text-brand-deep"
                    : "text-brand-muted hover:text-brand-deep",
                )}
              >
                {code === "zh-TW" ? "繁中" : "EN"}
              </button>
            ))}
          </div>
          <div data-auth-compact className="flex min-w-0 items-center">
            {auth}
          </div>
          <button
            type="button"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-brand-deep lg:hidden"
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
        <div className="bg-brand-cream px-4 py-4 lg:hidden">
          <div className="mb-3 inline-flex gap-1 text-xs" data-keep-locale>
            {(["zh-TW", "en"] as Locale[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLocale(code)}
                className={cn(
                  "rounded-full px-2.5 py-1",
                  locale === code
                    ? "bg-brand-sage/35 text-brand-deep"
                    : "text-brand-muted",
                )}
              >
                {code === "zh-TW" ? "繁中" : "EN"}
              </button>
            ))}
          </div>
          <nav className="flex flex-col gap-2">
            {navItems.map((item) => {
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "rounded-full px-3 py-2 text-base",
                    active ? "bg-brand-sage/25 text-brand-deep" : "text-brand-muted",
                  )}
                >
                  {locale === "en" ? item.labelEn : item.labelZh}
                </Link>
              );
            })}
            <div
              className="mt-2 px-3 py-2"
              onClick={(event) => {
                if ((event.target as HTMLElement).closest("a")) setOpen(false);
              }}
            >
              {auth}
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
