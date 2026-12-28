import { PortalGuideView } from "@/components/guide/PortalGuide";
import { requireAdminPage } from "@/lib/admin-scope";
import { getRequestLocale, tx } from "@/lib/i18n/server";

export async function generateMetadata() {
  const locale = await getRequestLocale();
  return { title: tx(locale, "學校管理員使用說明", "School admin guide") };
}

export default async function SchoolAdminGuidePage() {
  await requireAdminPage("/admin/guide");
  return <PortalGuideView role="school" />;
}
