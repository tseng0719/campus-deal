"use client";

import { Suspense } from "react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { LocaleProvider } from "@/lib/i18n/LocaleProvider";

function NavbarFallback() {
  return (
    <div className="h-[61px] border-b border-brand-deep/10 bg-brand-cream" />
  );
}

export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <LocaleProvider>
      <Suspense fallback={<NavbarFallback />}>
        <Navbar />
      </Suspense>
      <main className="flex-1">{children}</main>
      <Footer />
    </LocaleProvider>
  );
}
