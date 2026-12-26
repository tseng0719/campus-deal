"use client";

import Image from "next/image";
import Link from "next/link";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { navItems } from "@/data/mock";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export function Footer() {
  const { locale, t } = useLocale();

  return (
    <footer className="relative mt-auto overflow-hidden bg-brand-cream text-brand-deep">
      <svg
        className="block h-12 w-full text-[#e7efe4] md:h-16"
        viewBox="0 0 1440 80"
        preserveAspectRatio="none"
        aria-hidden
      >
        <path
          fill="currentColor"
          d="M0 28C220 78 420 0 680 34C920 66 1140 8 1440 40V80H0Z"
        />
      </svg>
      <div className="bg-[#e7efe4]">
        <div className="pointer-events-none absolute right-4 bottom-10 hidden h-20 w-20 opacity-80 md:block">
          <Image
            src="/campus-deal-assets/decor/flowers.png"
            alt=""
            fill
            className="object-contain"
            sizes="80px"
          />
        </div>
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-[1.3fr_1fr_1fr] md:px-6">
          <div>
            <div className="mb-4 w-40">
              <BrandLogo />
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-brand-muted">
              {t.footerAbout}
            </p>
          </div>

          <div>
            <p className="mb-4 font-wenkai text-lg text-brand-deep">
              {t.footerExplore}
            </p>
            <ul className="space-y-2 text-sm text-brand-muted">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="hover:text-brand-deep">
                    {locale === "en" ? item.labelEn : item.labelZh}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="mb-4 font-wenkai text-lg text-brand-coral">
              {t.footerJoin}
            </p>
            <ul className="space-y-2 text-sm text-brand-muted">
              <li>
                <Link href="/register/student" className="hover:text-brand-deep">
                  {t.studentRegister}
                </Link>
              </li>
              <li>
                <Link href="/register/merchant" className="hover:text-brand-deep">
                  {t.applyMerchant}
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-brand-deep">
                  {t.login}
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="px-4 py-4 text-center text-xs tracking-wide text-brand-muted md:px-6">
          © 2026 Campus Deal. Spend Less, Live More.
        </div>
      </div>
    </footer>
  );
}
