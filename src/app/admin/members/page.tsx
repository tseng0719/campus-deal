import { getAdminScope } from "@/lib/admin-scope";
import { studentStatusLabel, type StudentStatus } from "@/lib/student-status";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

function asStatus(value: string | null | undefined): StudentStatus {
  if (value === "pending" || value === "verified" || value === "rejected") return value;
  return "unverified";
}

const roleLabel: Record<string, string> = {
  student: "學生",
  merchant: "商家",
  admin: "管理員",
};

export default async function AdminMembersPage() {
  const scope = await getAdminScope();
  if (!scope) redirect("/login?next=/admin/members");
  const supabase = await createClient();

  let verificationQuery = supabase
    .from("student_verifications")
    .select("user_id, university_id, status, created_at")
    .order("created_at", { ascending: false });
  if (scope.universityId) verificationQuery = verificationQuery.eq("university_id", scope.universityId);
  const { data: verifications } = await verificationQuery;
  const verificationUserIds = [...new Set((verifications ?? []).map((row) => row.user_id))];
  const latestVerification = new Map<string, string>();
  for (const row of verifications ?? []) {
    if (!latestVerification.has(row.user_id)) latestVerification.set(row.user_id, row.status);
  }

  let query = supabase
    .from("profiles")
    .select("id, display_name, role, student_status, university_id, created_at")
    .order("created_at", { ascending: false });
  const { data: allRows } = await query;
  const rows = (allRows ?? []).filter((row) => {
    if (!scope.universityId) return true;
    if (row.university_id === scope.universityId) return true;
    return verificationUserIds.includes(row.id);
  });

  const schoolIds = [...new Set(rows.map((row) => row.university_id).filter(Boolean))];
  const { data: schools } = schoolIds.length
    ? await supabase.from("universities").select("id, name_zh").in("id", schoolIds)
    : { data: [] };
  const schoolMap = new Map((schools ?? []).map((row) => [row.id, row.name_zh]));

  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">會員管理</h1>
      <p className="mt-2 text-sm text-brand-deep/65">學生須完成身分驗證後，才能領取合作商家優惠券。</p>
      <div className="mt-8 overflow-x-auto">
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead className="border-b border-brand-deep/15 text-brand-deep/60">
            <tr>
              <th className="py-2 font-medium">名稱</th>
              <th className="py-2 font-medium">角色</th>
              <th className="py-2 font-medium">學校</th>
              <th className="py-2 font-medium">狀態</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-b border-brand-deep/10">
                <td className="py-3">{row.display_name || "未命名"}</td>
                <td className="py-3">{roleLabel[row.role] || row.role}</td>
                <td className="py-3">{row.university_id ? schoolMap.get(row.university_id) || "—" : "尚未選擇"}</td>
                <td className="py-3">
                  {row.role === "student" ? (
                    <>
                      {studentStatusLabel(asStatus(row.student_status))}
                      {latestVerification.get(row.id) && latestVerification.get(row.id) !== row.student_status
                        ? ` · 申請 ${studentStatusLabel(asStatus(latestVerification.get(row.id)))}`
                        : ""}
                    </>
                  ) : (
                    "啟用"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
