"use client";

import Image from "next/image";
import Link from "next/link";
import { navItems } from "@/data/mock";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export function Footer() {
  const { locale, t } = useLocale();

  return (
    <footer className="mt-auto border-t border-brand-deep/10 bg-[#F3EFE3]">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-[1.3fr_1fr_1fr] md:px-6">
        <div>
          <div className="relative mb-5 h-10 w-44">
            <Image
              src="/brand/logo.png"
              alt="Campus Deal"
              fill
              className="object-contain object-left"
              sizes="176px"
            />
          </div>
          <p className="max-w-sm text-base leading-7 text-brand-deep/70">
            {t.footerAbout}
          </p>
        </div>

        <div>
          <p className="mb-4 font-serif text-xl text-brand-deep">{t.footerExplore}</p>
          <ul className="space-y-2 text-base text-brand-deep/70">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-brand-teal">
                  {locale === "en" ? item.labelEn : item.labelZh}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="mb-4 font-serif text-xl text-brand-deep">{t.footerJoin}</p>
          <ul className="space-y-2 text-base text-brand-deep/70">
            <li>
              <Link href="/register/student" className="hover:text-brand-teal">
                {t.studentRegister}
              </Link>
            </li>
            <li>
              <Link href="/register/merchant" className="hover:text-brand-teal">
                {t.applyMerchant}
              </Link>
            </li>
            <li>
              <Link href="/login" className="hover:text-brand-teal">
                {t.login}
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-brand-deep/10 px-4 py-4 text-center text-sm text-brand-deep/50 md:px-6">
        © 2026 Campus Deal. Spend Less, Live More.
      </div>
    </footer>
  );
}
