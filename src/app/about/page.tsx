import type { Metadata } from "next";
import { AboutView } from "@/components/about/AboutView";
import { getRequestLocale, tx } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  return {
    title: tx(locale, "關於我們", "About"),
    description: tx(
      locale,
      "Campus Deal 是大學生專屬生活優惠平台。少一點花費，多一點生活。",
      "Campus Deal is a lifestyle deals platform for university students. Spend a little less and live a little more.",
    ),
  };
}

export default function AboutPage() {
  return <AboutView />;
}
