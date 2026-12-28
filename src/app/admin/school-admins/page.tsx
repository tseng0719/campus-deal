import Link from "next/link";
import { reviewSchoolAdmin } from "@/app/admin/ops-actions";
import { ReviewActions } from "@/components/admin/ReviewActions";
import { AssignSchoolAdmin, RevokeSchoolAdmin } from "@/components/admin/SchoolAdminControls";
import { WorkflowNotice } from "@/components/layout/WorkflowNotice";
import { StatusChip } from "@/components/offers/WorkflowOfferSummary";
import { requireSuperAdminPage } from "@/lib/admin-scope";
import { fetchUniversities } from "@/lib/data/universities";
import { getRequestLocale, tx } from "@/lib/i18n/server";
import { presentText } from "@/lib/i18n/to-english";
import { merchantStatusLabel } from "@/lib/offers/deal-type";
import { normalizeRole } from "@/lib/roles";
import { createClient } from "@/lib/supabase/server";
import { hasWorkflowSchema } from "@/lib/workflow-schema";

export default async function AdminSchoolAdminsPage() {
  await requireSuperAdminPage("/admin/school-admins");
  const locale = await getRequestLocale();
  const en = locale === "en";
  if (!(await hasWorkflowSchema())) return <WorkflowNotice title={tx(locale, "學校管理員資格", "School admin eligibility")} />;
  const supabase = await createClient();
  const [{ data: applications }, { data: profiles }, schools] = await Promise.all([
    supabase.from("school_admin_applications").select("*").order("created_at", { ascending: false }).limit(100),
    supabase.from("profiles").select("id, display_name, role, university_id").neq("role", "merchant").order("display_name"),
    fetchUniversities(),
  ]);
  const schoolName = new Map(schools.map((school) => [school.id, presentText(locale, school.nameZh, school.nameEn)]));
  const ordered = [...(applications ?? [])].sort((a, b) => Number(b.status === "pending") - Number(a.status === "pending"));
  const admins = (profiles ?? []).filter((row) => normalizeRole(row.role, row.university_id) === "university_admin");
  const members = (profiles ?? [])
    .filter((row) => row.role === "student")
    .map((row) => ({
      id: row.id,
      name: `${presentText(locale, row.display_name) || tx(locale, "未命名", "Unnamed")}${row.university_id ? ` · ${schoolName.get(row.university_id) ?? ""}` : ""}`,
    }));

  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">{tx(locale, "學校管理員資格審核", "School admin eligibility review")}</h1>
      <p className="mt-2 text-sm text-brand-deep/65">
        {tx(locale, "申請入口：", "Application page: ")}
        <Link href="/register/school-admin" className="text-brand-teal">/register/school-admin</Link>
      </p>

      <h2 className="mt-8 font-serif text-xl text-brand-deep">{tx(locale, "資格申請", "Applications")}</h2>
      <div className="mt-3">
        {ordered.map((row) => (
          <div key={row.id} className="flex flex-col justify-between gap-4 border-t border-brand-deep/15 py-5 lg:flex-row">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-serif text-lg text-brand-deep">
                  {presentText(locale, row.applicant_name)} · {schoolName.get(row.university_id) ?? tx(locale, "學校", "School")}
                </p>
                <StatusChip status={row.status} label={merchantStatusLabel(row.status, en)} />
              </div>
              <p className="mt-1 text-sm text-brand-deep/65">
                {presentText(locale, row.unit_title)} · {row.contact}
              </p>
              {row.note ? <p className="mt-1 whitespace-pre-line text-sm text-brand-deep/70">{presentText(locale, row.note)}</p> : null}
              {row.review_note ? (
                <p className="mt-1 text-sm text-brand-deep/55">
                  {tx(locale, "審核意見：", "Review note: ")}
                  {presentText(locale, row.review_note)}
                </p>
              ) : null}
            </div>
            {row.status === "pending" ? (
              <div className="w-full shrink-0 lg:w-72">
                <ReviewActions
                  action={reviewSchoolAdmin}
                  id={row.id}
                  approveStatus="approved"
                  rejectStatus="rejected"
                  approveLabel={tx(locale, "核准", "Approve")}
                  rejectLabel={tx(locale, "退回", "Send back")}
                  requireRejectNote
                />
              </div>
            ) : null}
          </div>
        ))}
        {!ordered.length ? <p className="text-sm text-brand-deep/55">{tx(locale, "目前沒有學校管理員申請。", "There are no school admin applications.")}</p> : null}
      </div>

      <h2 className="mt-10 font-serif text-xl text-brand-deep">{tx(locale, "現任學校管理員", "Current school admins")}</h2>
      <ul className="mt-3">
        {admins.map((row) => (
          <li key={row.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-brand-deep/15 py-3 text-sm">
            <span className="text-brand-deep">
              {presentText(locale, row.display_name) || tx(locale, "未命名", "Unnamed")} · {schoolName.get(row.university_id) ?? tx(locale, "學校", "School")}
            </span>
            <RevokeSchoolAdmin userId={row.id} />
          </li>
        ))}
        {!admins.length ? <li className="text-sm text-brand-deep/55">{tx(locale, "尚未指派學校管理員。", "No school admins have been assigned.")}</li> : null}
      </ul>

      <h2 className="mt-10 font-serif text-xl text-brand-deep">{tx(locale, "直接指派", "Assign directly")}</h2>
      <AssignSchoolAdmin members={members} schools={schools.map((school) => ({ id: school.id, name: presentText(locale, school.nameZh, school.nameEn) }))} />
    </div>
  );
}
