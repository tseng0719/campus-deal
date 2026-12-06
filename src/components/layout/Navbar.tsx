"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AuthStatus } from "@/components/layout/AuthStatus";
import { navItems } from "@/data/mock";
import { type Locale } from "@/lib/i18n/config";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { cn } from "@/lib/utils";

export function Navbar() {
  const pathname = usePathname();
  const { locale, setLocale, t } = useLocale();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#e6e0d4] bg-[#faf7f2]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 md:px-6">
        <Link
          href="/"
          className="relative block h-10 w-[10.5rem] shrink-0 md:h-11 md:w-48"
        >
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
                  "whitespace-nowrap text-[0.95rem] font-medium text-[#6b655c] transition-colors hover:text-[#2e2b26]",
                  active &&
                    "text-[#2e2b26] underline decoration-[#8e9775] decoration-2 underline-offset-8",
                )}
              >
                {locale === "en" ? item.labelEn : item.labelZh}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <div className="hidden items-center rounded-full border border-[#e6e0d4] bg-[#f5f1e7] p-0.5 text-xs sm:flex">
            {(["zh-TW", "en"] as Locale[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLocale(code)}
                className={cn(
                  "rounded-full px-2.5 py-1 transition-colors",
                  locale === code
                    ? "bg-white text-[#2e2b26] shadow-[0_2px_8px_rgba(46,43,38,0.06)]"
                    : "text-[#9a9286] hover:text-[#2e2b26]",
                )}
              >
                {code === "zh-TW" ? "繁中" : "EN"}
              </button>
            ))}
          </div>
          <AuthStatus />
          <button
            type="button"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#e6e0d4] text-[#2e2b26] lg:hidden"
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
        <div className="border-t border-[#e6e0d4] bg-[#faf7f2] px-4 py-4 lg:hidden">
          <div className="mb-3 inline-flex rounded-full border border-[#e6e0d4] bg-[#f5f1e7] p-0.5 text-xs">
            {(["zh-TW", "en"] as Locale[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLocale(code)}
                className={cn(
                  "rounded-full px-2.5 py-1",
                  locale === code
                    ? "bg-white text-[#2e2b26]"
                    : "text-[#9a9286]",
                )}
              >
                {code === "zh-TW" ? "繁中" : "EN"}
              </button>
            ))}
          </div>
          <nav className="flex flex-col gap-3">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="py-1 text-base text-[#2e2b26]"
              >
                {locale === "en" ? item.labelEn : item.labelZh}
              </Link>
            ))}
            <Link
              href="/login"
              onClick={() => setOpen(false)}
              className="mt-2 rounded-full border border-[#e6e0d4] px-3 py-2 text-center text-base text-[#2e2b26]"
            >
              {t.loginRegister}
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
