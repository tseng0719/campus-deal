"use server";

import { revalidatePath } from "next/cache";
import { writeAuditLog } from "@/lib/audit";
import { getAdminScope } from "@/lib/admin-scope";
import { notifyStudent, syncStudentProfileStatus } from "@/lib/student-status-write";
import { createClient } from "@/lib/supabase/server";

async function requireAdmin() {
  const scope = await getAdminScope();
  const supabase = await createClient();
  if (!scope) return { error: "需要管理員權限" as const, supabase, scope: null };
  return { error: null, supabase, scope };
}

function revalidateAdmin() {
  revalidatePath("/admin");
  revalidatePath("/admin/verifications");
  revalidatePath("/admin/merchants");
  revalidatePath("/admin/offers");
  revalidatePath("/admin/members");
  revalidatePath("/admin/audit-logs");
  revalidatePath("/offers");
  revalidatePath("/merchants");
  revalidatePath("/student");
  revalidatePath("/student/verification");
  revalidatePath("/student/profile");
  revalidatePath("/student/coupons");
  revalidatePath("/student/notifications");
  revalidatePath("/merchant");
}

export async function reviewStudentVerification(formData: FormData) {
  const { error, supabase, scope } = await requireAdmin();
  if (error || !scope) return { error: error ?? "需要管理員權限" };
  const id = String(formData.get("id") ?? "");
  const decision = String(formData.get("decision") ?? "");
  const note = String(formData.get("note") ?? "").trim();
  if (!["verified", "rejected"].includes(decision)) return { error: "無效的審核結果" };
  if (decision === "rejected" && !note) return { error: "退回時請填寫原因" };

  const rpc = await supabase.rpc("admin_review_student_verification", {
    p_id: id,
    p_decision: decision,
    p_note: note,
  });
  if (!rpc.error) {
    revalidateAdmin();
    return { ok: true };
  }

  const { data: row } = await supabase
    .from("student_verifications")
    .select("id, user_id, university_id, status")
    .eq("id", id)
    .maybeSingle();
  if (!row) return { error: "找不到驗證申請" };
  if (scope.universityId && row.university_id !== scope.universityId) {
    return { error: "只能審核本校學生" };
  }

  const verificationUpdate = await supabase
    .from("student_verifications")
    .update({
      status: decision,
      review_note: note,
      reviewed_by: scope.userId,
      reviewed_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select("id, status")
    .maybeSingle();
  if (verificationUpdate.error || verificationUpdate.data?.status !== decision) {
    return { error: verificationUpdate.error?.message ?? "無法更新驗證申請" };
  }

  const profileUpdate = await supabase
    .from("profiles")
    .update({
      student_status: decision,
      university_id: row.university_id,
    })
    .eq("id", row.user_id)
    .select("id, student_status")
    .maybeSingle();
  const synced =
    !profileUpdate.error && profileUpdate.data?.student_status === decision
      ? { error: null }
      : await syncStudentProfileStatus({
          userId: row.user_id,
          status: decision as "verified" | "rejected",
          universityId: row.university_id,
        });
  await writeAuditLog({
    action: decision === "verified" ? "approve_student_verification" : "reject_student_verification",
    entityType: "student_verification",
    entityId: id,
    meta: { user_id: row.user_id, note, profile_error: synced.error },
  });
  if (synced.error) {
    revalidateAdmin();
    return {
      error: `驗證紀錄已更新，但學生狀態寫入失敗：${synced.error}`,
    };
  }
  await notifyStudent({
    userId: row.user_id,
    kind: decision === "verified" ? "verification_approved" : "verification_rejected",
    titleZh: decision === "verified" ? "學生身分已通過" : "學生身分未通過",
    titleEn: decision === "verified" ? "Student verification approved" : "Student verification rejected",
    bodyZh: note || (decision === "verified" ? "你現在可以領取合作商家優惠券。" : "請依退回原因補正後重新提交。"),
    bodyEn: note || (decision === "verified" ? "You can now claim partner coupons." : "Please update your application and submit again."),
  });
  revalidateAdmin();
  return { ok: true };
}

export async function syncStudentVerificationStatus(formData: FormData) {
  const { error, supabase, scope } = await requireAdmin();
  if (error || !scope) return { error: error ?? "需要管理員權限" };
  const id = String(formData.get("id") ?? "");
  const { data: row } = await supabase
    .from("student_verifications")
    .select("id, user_id, university_id, status")
    .eq("id", id)
    .maybeSingle();
  if (!row) return { error: "找不到驗證申請" };
  if (scope.universityId && row.university_id !== scope.universityId) {
    return { error: "只能同步本校學生" };
  }
  if (row.status !== "verified" && row.status !== "rejected" && row.status !== "pending") {
    return { error: "這筆申請目前不能同步" };
  }
  const profileUpdate = await supabase
    .from("profiles")
    .update({
      student_status: row.status,
      university_id: row.university_id,
    })
    .eq("id", row.user_id)
    .select("id, student_status")
    .maybeSingle();
  const synced =
    !profileUpdate.error && profileUpdate.data?.student_status === row.status
      ? { error: null }
      : await syncStudentProfileStatus({
          userId: row.user_id,
          status: row.status as "verified" | "rejected" | "pending",
          universityId: row.university_id,
        });
  await writeAuditLog({
    action: "sync_student_verification_status",
    entityType: "student_verification",
    entityId: id,
    meta: { user_id: row.user_id, status: row.status, profile_error: synced.error },
  });
  revalidateAdmin();
  if (synced.error) return { error: `帳號狀態同步失敗：${synced.error}` };
  return { ok: true };
}

export async function reviewMerchant(formData: FormData) {
  const { error, supabase, scope } = await requireAdmin();
  if (error || !scope) return { error: error ?? "需要管理員權限" };
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!["approved", "rejected", "suspended"].includes(status)) return { error: "無效的商家狀態" };

  const rpc = await supabase.rpc("admin_set_merchant_status", { p_id: id, p_status: status });
  if (!rpc.error) {
    revalidateAdmin();
    return { ok: true };
  }

  const { data: merchant } = await supabase.from("merchants").select("id, name, owner_id").eq("id", id).maybeSingle();
  if (!merchant) return { error: "找不到商家" };
  const { error: updateError } = await supabase.from("merchants").update({ status }).eq("id", id);
  if (updateError) return { error: updateError.message };
  if (status === "approved") {
    await supabase.from("profiles").update({ role: "merchant" }).eq("id", merchant.owner_id).neq("role", "admin");
  }
  await writeAuditLog({
    action: "set_merchant_status",
    entityType: "merchant",
    entityId: id,
    meta: { status, name: merchant.name },
  });
  revalidateAdmin();
  return { ok: true };
}

export async function reviewPartnerOffer(formData: FormData) {
  const { error, supabase, scope } = await requireAdmin();
  if (error || !scope) return { error: error ?? "需要管理員權限" };
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!["published", "rejected", "archived"].includes(status)) return { error: "無效的優惠狀態" };

  const rpc = await supabase.rpc("admin_set_partner_offer_status", { p_id: id, p_status: status });
  if (!rpc.error) {
    revalidateAdmin();
    return { ok: true };
  }

  const { data: offer } = await supabase
    .from("offers")
    .select("id, title, source_type")
    .eq("id", id)
    .eq("source_type", "merchant")
    .maybeSingle();
  if (!offer) return { error: "找不到合作優惠" };
  const patch: { status: string; last_verified_at?: string } = { status };
  if (status === "published") patch.last_verified_at = new Date().toISOString();
  const { error: updateError } = await supabase.from("offers").update(patch).eq("id", id);
  if (updateError) return { error: updateError.message };
  await writeAuditLog({
    action: "set_partner_offer_status",
    entityType: "offer",
    entityId: id,
    meta: { status, title: offer.title },
  });
  revalidateAdmin();
  return { ok: true };
}
