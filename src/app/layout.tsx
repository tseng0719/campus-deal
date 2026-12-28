import type { Metadata } from "next";
import { Cormorant_Garamond, Noto_Sans_TC, Noto_Serif_TC } from "next/font/google";
import { AuthMenu } from "@/components/layout/AuthMenu";
import { SiteShell } from "@/components/layout/SiteShell";
import { getRequestLocale } from "@/lib/i18n/server";
import "./globals.css";

const notoSans = Noto_Sans_TC({
  variable: "--font-noto-sans",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

const notoSerif = Noto_Serif_TC({
  variable: "--font-noto-serif",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const displaySerif = Cormorant_Garamond({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const en = locale === "en";
  return {
    title: {
      default: en ? "Campus Deal | Student lifestyle deals" : "Campus Deal｜大學生專屬生活優惠平台",
      template: "%s | Campus Deal",
    },
    description: en
      ? "Spend a little less and live a little more. Campus Deal connects students, partner shops, and campus deals."
      : "少一點花費，多一點生活。Campus Deal 串接學生、合作商家與校園日常優惠。",
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getRequestLocale();
  return (
    <html lang={locale === "en" ? "en" : "zh-TW"}>
      <body
        className={`${notoSans.variable} ${notoSerif.variable} ${displaySerif.variable} flex min-h-full flex-col antialiased`}
      >
        <SiteShell auth={<AuthMenu />} locale={locale}>
          {children}
        </SiteShell>
      </body>
    </html>
  );
}
