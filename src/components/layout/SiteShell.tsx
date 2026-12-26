"use client";

import { Suspense } from "react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { LocaleProvider } from "@/lib/i18n/LocaleProvider";

function NavbarFallback() {
  return <div className="h-[76px] bg-brand-cream" />;
}

export function SiteShell({
  children,
  auth,
}: {
  children: React.ReactNode;
  auth: React.ReactNode;
}) {
  return (
    <LocaleProvider>
      <Suspense fallback={<NavbarFallback />}>
        <Navbar auth={auth} />
      </Suspense>
      <main className="flex-1">{children}</main>
      <Footer />
    </LocaleProvider>
  );
}
