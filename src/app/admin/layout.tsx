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
      isSchoolAdmin={scope.role === "university_admin"}
      initialQueue={queue}
    >
      {scope.legacyRole ? (
        <p className="status-banner mb-6 text-sm">
          資料庫尚未套用最高管理員角色設定。請在 Supabase SQL Editor 執行
          <code className="mx-1 break-all">supabase/migrations/20261228010000_super_admin_role.sql</code>
          後重新整理。
        </p>
      ) : null}
      {children}
    </AdminChrome>
  );
}
