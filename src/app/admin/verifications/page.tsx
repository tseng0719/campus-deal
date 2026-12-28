import { ReviewActions } from "@/components/admin/ReviewActions";
import { StatusSyncButton } from "@/components/admin/StatusSyncButton";
import { reviewStudentVerification } from "@/app/admin/ops-actions";
import { getAdminScope } from "@/lib/admin-scope";
import { getRequestLocale, tx } from "@/lib/i18n/server";
import { presentText } from "@/lib/i18n/to-english";
import { verificationBucket } from "@/lib/roles";
import { studentStatusLabel, type StudentStatus } from "@/lib/student-status";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

function asStatus(value: string | null | undefined): StudentStatus {
  if (value === "pending" || value === "verified" || value === "rejected") return value;
  return "unverified";
}

export default async function AdminVerificationsPage() {
  const scope = await getAdminScope();
  if (!scope) redirect("/login?next=/admin/verifications");
  const locale = await getRequestLocale();
  const supabase = await createClient();
  let query = supabase
    .from("student_verifications")
    .select("id, user_id, university_id, student_id_number, note, status, document_path, review_note, created_at")
    .order("created_at", { ascending: false })
    .limit(80);
  if (scope.universityId) query = query.eq("university_id", scope.universityId);
  const { data: rows } = await query;
  const ordered = [...(rows ?? [])].sort((a, b) => {
    if (a.status === "pending" && b.status !== "pending") return -1;
    if (b.status === "pending" && a.status !== "pending") return 1;
    return 0;
  });
  const userIds = [...new Set(ordered.map((row) => row.user_id))];
  const schoolIds = [...new Set(ordered.map((row) => row.university_id).filter(Boolean))];
  const [{ data: profiles }, { data: schools }] = await Promise.all([
    userIds.length
      ? supabase.from("profiles").select("id, display_name, student_status").in("id", userIds)
      : Promise.resolve({ data: [] }),
    schoolIds.length
      ? supabase.from("universities").select("id, name_zh, name_en").in("id", schoolIds)
      : Promise.resolve({ data: [] }),
  ]);
  const profileMap = new Map((profiles ?? []).map((row) => [row.id, row]));
  const schoolMap = new Map((schools ?? []).map((row) => [row.id, presentText(locale, row.name_zh, row.name_en)]));
  const pendingCount = ordered.filter((row) => row.status === "pending").length;

  const proofs = await Promise.all(
    ordered.map(async (row) => {
      if (!row.document_path) return [row.id, ""] as const;
      const signed = await supabase.storage
        .from(verificationBucket(row.document_path))
        .createSignedUrl(row.document_path, 600);
      return [row.id, signed.data?.signedUrl ?? ""] as const;
    }),
  );
  const proofMap = new Map(proofs);

  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">{tx(locale, "學生身分審核", "Student verification")}</h1>
      <p className="mt-2 text-sm text-brand-deep/65">
        {scope.universityId
          ? tx(locale, `僅顯示${scope.schoolName || "本校"}的申請。`, `Showing applications for ${presentText(locale, scope.schoolName) || "this school"}. `)
          : tx(locale, "顯示全站各校的申請。", "Showing applications from every school. ")}
        {tx(locale, "通過後學生才能領取需要學生身分的優惠券。目前待審 ", "Students can claim coupons that require student status after approval. Pending: ")}
        {pendingCount}
        {tx(locale, " 件。", ".")}
      </p>
      <div className="mt-8 space-y-4">
        {ordered.map((row) => {
          const profile = profileMap.get(row.user_id);
          const proofUrl = proofMap.get(row.id) ?? "";
          const applicationStatus = asStatus(row.status);
          const accountStatus = asStatus(profile?.student_status);
          const needsSync = applicationStatus !== "unverified" && applicationStatus !== accountStatus;
          return (
            <div key={row.id} className="border-t border-brand-deep/15 py-4">
              <p className="font-serif text-lg text-brand-deep">
                {presentText(locale, profile?.display_name) || tx(locale, "學生", "Student")} · {schoolMap.get(row.university_id) || tx(locale, "未填學校", "School not listed")}
              </p>
              <p className="mt-1 text-sm text-brand-deep/65">
                {tx(locale, "申請狀態 ", "Application ")}
                {studentStatusLabel(asStatus(row.status), locale)} · {tx(locale, "帳號狀態", "Account")}{" "}
                {studentStatusLabel(asStatus(profile?.student_status), locale)}
                {row.student_id_number ? ` · ${tx(locale, "學號", "Student ID")} ${row.student_id_number}` : ""}
              </p>
              <p className="mt-1 text-xs text-brand-deep/45">
                {tx(locale, "送出 ", "Submitted ")}{row.created_at?.slice(0, 16)?.replace("T", " ") || "—"}
              </p>
              {row.note ? <p className="mt-1 text-sm text-brand-deep/70">{presentText(locale, row.note)}</p> : null}
              {proofUrl ? (
                <div className="mt-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={proofUrl} alt={tx(locale, "學生證明文件", "Student proof document")} className="max-h-56 border border-brand-deep/10 object-contain" />
                  <a href={proofUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm text-brand-teal">
                    {tx(locale, "另開證明文件", "Open proof document")}
                  </a>
                </div>
              ) : (
                <p className="mt-2 text-sm text-brand-deep/55">{tx(locale, "尚未上傳證明文件", "No proof document uploaded")}</p>
              )}
              {row.status === "pending" ? (
                <div className="mt-3 max-w-md">
                  <ReviewActions
                    action={reviewStudentVerification}
                    id={row.id}
                    approveStatus="verified"
                    rejectStatus="rejected"
                    approveLabel={tx(locale, "通過", "Approve")}
                    rejectLabel={tx(locale, "退回", "Send back")}
                    requireRejectNote
                  />
                </div>
              ) : (
                <>
                  <p className="mt-2 text-sm text-brand-deep/55">{presentText(locale, row.review_note) || tx(locale, "已審核", "Reviewed")}</p>
                  {!scope.universityId && row.status === "verified" ? (
                    <div className="mt-3 max-w-md">
                      <ReviewActions
                        action={reviewStudentVerification}
                        id={row.id}
                        approveStatus="verified"
                        rejectStatus="rejected"
                        approveLabel={tx(locale, "通過", "Approve")}
                        rejectLabel={tx(locale, "撤銷驗證", "Revoke verification")}
                        requireRejectNote
                        hideApprove
                      />
                    </div>
                  ) : null}
                </>
              )}
              {needsSync ? <StatusSyncButton id={row.id} /> : null}
            </div>
          );
        })}
        {!ordered.length ? <p className="text-sm text-brand-deep/55">{tx(locale, "目前沒有學生驗證申請。", "There are no student verification applications.")}</p> : null}
      </div>
    </div>
  );
}
