import type { Metadata } from "next";
import { AboutView } from "@/components/about/AboutView";

export const metadata: Metadata = {
  title: "關於我們",
  description: "Campus Deal 是大學生專屬生活優惠平台。少一點花費，多一點生活。",
};

export default function AboutPage() {
  return <AboutView />;
}
