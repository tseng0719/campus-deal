import { UserPermissionManager, type ManagedUser } from "@/components/admin/UserPermissionManager";
import { requireSuperAdminPage } from "@/lib/admin-scope";
import { taipeiDate } from "@/lib/data/deal-workflow";
import { isDualTaipeiRegion } from "@/lib/data/universities";
import { getRequestLocale, tx } from "@/lib/i18n/server";
import { presentText } from "@/lib/i18n/to-english";
import { normalizeRole } from "@/lib/roles";
import { createClient } from "@/lib/supabase/server";

export default async function AdminMembersPage() {
  const scope = await requireSuperAdminPage("/admin/members");
  const locale = await getRequestLocale();
  const supabase = await createClient();

  const [{ data: verifications }, { data: allRows }, { data: schools }, { data: merchants }, emails] = await Promise.all([
    supabase.from("student_verifications").select("user_id, status, created_at").order("created_at", { ascending: false }),
    supabase
      .from("profiles")
      .select("id, display_name, role, student_status, university_id, created_at")
      .order("created_at", { ascending: false }),
    supabase.from("universities").select("id, name_zh, name_en, is_active, region").order("name_zh"),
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
    name: presentText(locale, row.display_name) || tx(locale, "未命名", "Unnamed"),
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
      <h1 className="font-serif text-3xl text-brand-deep">{tx(locale, "使用者及權限管理", "Users and permissions")}</h1>
      <p className="mt-2 text-sm text-brand-deep/65">
        {tx(
          locale,
          "調整使用者的角色、所屬學校與學生驗證狀態。最高管理員帳號只能由後端建立。",
          "Change a user's role, school, and student verification status. Super admin accounts can only be created on the backend.",
        )}
      </p>
      <UserPermissionManager
        users={users}
        schools={(schools ?? [])
          .filter((school) => isDualTaipeiRegion(school.region) || users.some((user) => user.universityId === school.id))
          .map((school) => ({ id: school.id, name: presentText(locale, school.name_zh, school.name_en), active: Boolean(school.is_active) }))}
        editable={!scope.legacyRole}
      />
    </div>
  );
}
