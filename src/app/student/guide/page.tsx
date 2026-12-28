import { PortalGuideView } from "@/components/guide/PortalGuide";
import { getRequestLocale, tx } from "@/lib/i18n/server";

export async function generateMetadata() {
  const locale = await getRequestLocale();
  return { title: tx(locale, "學生使用說明", "Student guide") };
}

export default function StudentGuidePage() {
  return <PortalGuideView role="student" />;
}
