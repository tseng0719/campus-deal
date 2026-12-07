import { AdminChrome } from "@/components/admin/AdminChrome";
import { getAdminScope } from "@/lib/admin-scope";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const scope = await getAdminScope();
  return (
    <AdminChrome schoolName={scope?.schoolName ?? ""} schoolNameEn={scope?.schoolNameEn ?? ""}>
      {children}
    </AdminChrome>
  );
}
