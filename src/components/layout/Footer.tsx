"use client";

import Image from "next/image";
import Link from "next/link";
import { navItems } from "@/data/mock";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export function Footer() {
  const { locale, t } = useLocale();

  return (
    <footer className="mt-auto border-t border-[#e6e0d4] bg-[#2e2b26] text-[#faf7f2]">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-[1.3fr_1fr_1fr] md:px-6">
        <div>
          <div className="relative mb-5 h-10 w-44">
            <Image
              src="/brand/logo.png"
              alt="Campus Deal"
              fill
              className="object-contain object-left brightness-0 invert"
              sizes="176px"
            />
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-[#faf7f2]/70">
            {t.footerAbout}
          </p>
        </div>

        <div>
          <p className="mb-4 font-wenkai text-lg tracking-wide text-[#b8cfcb]">
            {t.footerExplore}
          </p>
          <ul className="space-y-2 text-sm text-[#faf7f2]/70">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-[#b8cfcb]">
                  {locale === "en" ? item.labelEn : item.labelZh}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="mb-4 font-wenkai text-lg tracking-wide text-[#e5c1c5]">
            {t.footerJoin}
          </p>
          <ul className="space-y-2 text-sm text-[#faf7f2]/70">
            <li>
              <Link href="/register/student" className="hover:text-[#b8cfcb]">
                {t.studentRegister}
              </Link>
            </li>
            <li>
              <Link href="/register/merchant" className="hover:text-[#b8cfcb]">
                {t.applyMerchant}
              </Link>
            </li>
            <li>
              <Link href="/login" className="hover:text-[#b8cfcb]">
                {t.login}
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-[#faf7f2]/10 px-4 py-4 text-center text-xs tracking-wide text-[#faf7f2]/45 md:px-6">
        © 2026 Campus Deal. Spend Less, Live More.
      </div>
    </footer>
  );
}
