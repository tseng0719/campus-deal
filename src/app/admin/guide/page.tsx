import { PortalGuideView } from "@/components/guide/PortalGuide";
import { requireAdminPage } from "@/lib/admin-scope";

export const metadata = { title: "學校管理員使用說明" };

export default async function SchoolAdminGuidePage() {
  await requireAdminPage("/admin/guide");
  return <PortalGuideView role="school" />;
}
