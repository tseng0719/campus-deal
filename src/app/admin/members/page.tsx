import { UserPermissionManager, type ManagedUser } from "@/components/admin/UserPermissionManager";
import { requireSuperAdminPage } from "@/lib/admin-scope";
import { taipeiDate } from "@/lib/data/deal-workflow";
import { isDualTaipeiRegion } from "@/lib/data/universities";
import { normalizeRole } from "@/lib/roles";
import { createClient } from "@/lib/supabase/server";

export default async function AdminMembersPage() {
  const scope = await requireSuperAdminPage("/admin/members");
  const supabase = await createClient();

  const [{ data: verifications }, { data: allRows }, { data: schools }, { data: merchants }, emails] = await Promise.all([
    supabase.from("student_verifications").select("user_id, status, created_at").order("created_at", { ascending: false }),
    supabase
      .from("profiles")
      .select("id, display_name, role, student_status, university_id, created_at")
      .order("created_at", { ascending: false }),
    supabase.from("universities").select("id, name_zh, is_active, region").order("name_zh"),
    supabase.from("merchants").select("owner_id"),
    scope.legacyRole ? Promise.resolve({ data: [] }) : supabase.rpc("super_admin_user_emails"),
  ]);

  const latestVerification = new Map<string, string>();
  for (const row of verifications ?? []) {
    if (!latestVerification.has(row.user_id)) latestVerification.set(row.user_id, row.status);
  }
  const emailMap = new Map(
    ((emails.data ?? []) as { id: string; email: string; last_sign_in_at: string | null }[]).map((row) => [row.id, row]),
  );
  const owners = new Set((merchants ?? []).map((row) => row.owner_id));

  const users: ManagedUser[] = (allRows ?? []).map((row) => ({
    id: row.id,
    name: row.display_name || "未命名",
    email: emailMap.get(row.id)?.email ?? "",
    role: normalizeRole(row.role, row.university_id) ?? "student",
    universityId: row.university_id ?? "",
    studentStatus: row.student_status || "unverified",
    applicationStatus: latestVerification.get(row.id) ?? "",
    hasMerchant: owners.has(row.id),
    createdAt: taipeiDate(row.created_at),
    lastSignIn: taipeiDate(emailMap.get(row.id)?.last_sign_in_at),
    isSelf: row.id === scope.userId,
  }));

  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">使用者及權限管理</h1>
      <p className="mt-2 text-sm text-brand-deep/65">
        調整使用者的角色、所屬學校與學生驗證狀態。最高管理員帳號只能由後端建立。
      </p>
      <UserPermissionManager
        users={users}
        schools={(schools ?? [])
          .filter((school) => isDualTaipeiRegion(school.region) || users.some((user) => user.universityId === school.id))
          .map((school) => ({ id: school.id, name: school.name_zh, active: Boolean(school.is_active) }))}
        editable={!scope.legacyRole}
      />
    </div>
  );
}
