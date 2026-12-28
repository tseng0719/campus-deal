import { AdminChrome } from "@/components/admin/AdminChrome";
import { requireAdminPage } from "@/lib/admin-scope";
import { loadReviewQueue } from "@/lib/data/deal-workflow";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const scope = await requireAdminPage();
  const queue = await loadReviewQueue(scope.universityId);
  return (
    <AdminChrome
      schoolName={scope.schoolName}
      schoolNameEn={scope.schoolNameEn}
      isSchoolAdmin={Boolean(scope.universityId)}
      initialQueue={queue}
    >
      {children}
    </AdminChrome>
  );
}
