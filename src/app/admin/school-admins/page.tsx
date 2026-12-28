import Link from "next/link";
import { reviewSchoolAdmin } from "@/app/admin/ops-actions";
import { ReviewActions } from "@/components/admin/ReviewActions";
import { AssignSchoolAdmin, RevokeSchoolAdmin } from "@/components/admin/SchoolAdminControls";
import { WorkflowNotice } from "@/components/layout/WorkflowNotice";
import { StatusChip } from "@/components/offers/WorkflowOfferSummary";
import { requireSuperAdminPage } from "@/lib/admin-scope";
import { fetchUniversities } from "@/lib/data/universities";
import { merchantStatusLabel } from "@/lib/offers/deal-type";
import { normalizeRole } from "@/lib/roles";
import { createClient } from "@/lib/supabase/server";
import { hasWorkflowSchema } from "@/lib/workflow-schema";

export default async function AdminSchoolAdminsPage() {
  await requireSuperAdminPage("/admin/school-admins");
  if (!(await hasWorkflowSchema())) return <WorkflowNotice title="學校管理員資格" />;
  const supabase = await createClient();
  const [{ data: applications }, { data: profiles }, schools] = await Promise.all([
    supabase.from("school_admin_applications").select("*").order("created_at", { ascending: false }).limit(100),
    supabase.from("profiles").select("id, display_name, role, university_id").neq("role", "merchant").order("display_name"),
    fetchUniversities(),
  ]);
  const schoolName = new Map(schools.map((school) => [school.id, school.nameZh]));
  const ordered = [...(applications ?? [])].sort((a, b) => Number(b.status === "pending") - Number(a.status === "pending"));
  const admins = (profiles ?? []).filter((row) => normalizeRole(row.role, row.university_id) === "university_admin");
  const members = (profiles ?? [])
    .filter((row) => row.role === "student")
    .map((row) => ({
      id: row.id,
      name: `${row.display_name || "未命名"}${row.university_id ? ` · ${schoolName.get(row.university_id) ?? ""}` : ""}`,
    }));

  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">學校管理員資格審核</h1>
      <p className="mt-2 text-sm text-brand-deep/65">
        申請入口：
        <Link href="/register/school-admin" className="text-brand-teal">/register/school-admin</Link>
      </p>

      <h2 className="mt-8 font-serif text-xl text-brand-deep">資格申請</h2>
      <div className="mt-3">
        {ordered.map((row) => (
          <div key={row.id} className="flex flex-col justify-between gap-4 border-t border-brand-deep/15 py-5 lg:flex-row">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-serif text-lg text-brand-deep">
                  {row.applicant_name} · {schoolName.get(row.university_id) ?? "學校"}
                </p>
                <StatusChip status={row.status} label={merchantStatusLabel(row.status)} />
              </div>
              <p className="mt-1 text-sm text-brand-deep/65">{row.unit_title} · {row.contact}</p>
              {row.note ? <p className="mt-1 whitespace-pre-line text-sm text-brand-deep/70">{row.note}</p> : null}
              {row.review_note ? <p className="mt-1 text-sm text-brand-deep/55">審核意見：{row.review_note}</p> : null}
            </div>
            {row.status === "pending" ? (
              <div className="w-full shrink-0 lg:w-72">
                <ReviewActions
                  action={reviewSchoolAdmin}
                  id={row.id}
                  approveStatus="approved"
                  rejectStatus="rejected"
                  approveLabel="核准"
                  rejectLabel="退回"
                  requireRejectNote
                />
              </div>
            ) : null}
          </div>
        ))}
        {!ordered.length ? <p className="text-sm text-brand-deep/55">目前沒有學校管理員申請。</p> : null}
      </div>

      <h2 className="mt-10 font-serif text-xl text-brand-deep">現任學校管理員</h2>
      <ul className="mt-3">
        {admins.map((row) => (
          <li key={row.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-brand-deep/15 py-3 text-sm">
            <span className="text-brand-deep">
              {row.display_name || "未命名"} · {schoolName.get(row.university_id) ?? "學校"}
            </span>
            <RevokeSchoolAdmin userId={row.id} />
          </li>
        ))}
        {!admins.length ? <li className="text-sm text-brand-deep/55">尚未指派學校管理員。</li> : null}
      </ul>

      <h2 className="mt-10 font-serif text-xl text-brand-deep">直接指派</h2>
      <AssignSchoolAdmin members={members} schools={schools.map((school) => ({ id: school.id, name: school.nameZh }))} />
    </div>
  );
}
