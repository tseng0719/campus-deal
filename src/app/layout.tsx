import type { Metadata } from "next";
import { Cormorant_Garamond, Noto_Sans_TC, Noto_Serif_TC } from "next/font/google";
import { AuthMenu } from "@/components/layout/AuthMenu";
import { SiteShell } from "@/components/layout/SiteShell";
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

export const metadata: Metadata = {
  title: {
    default: "Campus Deal｜大學生專屬生活優惠平台",
    template: "%s｜Campus Deal",
  },
  description:
    "少一點花費，多一點生活。Campus Deal 串接學生、合作商家與校園日常優惠。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-TW">
      <body
        className={`${notoSans.variable} ${notoSerif.variable} ${displaySerif.variable} flex min-h-full flex-col antialiased`}
      >
        <SiteShell auth={<AuthMenu />}>{children}</SiteShell>
      </body>
    </html>
  );
}
