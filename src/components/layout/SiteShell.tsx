"use client";

import { Suspense } from "react";
import { LocalePolish } from "@/components/i18n/LocalePolish";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import type { Locale } from "@/lib/i18n/config";
import { LocaleProvider } from "@/lib/i18n/LocaleProvider";

function NavbarFallback() {
  return <div className="h-[76px] bg-brand-cream" />;
}

export function SiteShell({
  children,
  auth,
  locale,
}: {
  children: React.ReactNode;
  auth: React.ReactNode;
  locale?: Locale;
}) {
  return (
    <LocaleProvider initialLocale={locale}>
      <Suspense fallback={<NavbarFallback />}>
        <Navbar auth={auth} />
      </Suspense>
      <main className="flex-1">{children}</main>
      <Footer />
      <LocalePolish />
    </LocaleProvider>
  );
}
