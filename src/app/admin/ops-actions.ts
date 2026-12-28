"use server";

import { revalidatePath } from "next/cache";
import { getAdminScope } from "@/lib/admin-scope";
import { workflowError } from "@/lib/roles";
import { createClient } from "@/lib/supabase/server";

async function requireAdmin() {
  const scope = await getAdminScope();
  const supabase = await createClient();
  if (!scope) return { error: "需要管理員權限" as const, supabase, scope: null };
  return { error: null, supabase, scope };
}

async function requireSuperAdmin() {
  const result = await requireAdmin();
  if (result.scope && result.scope.role !== "super_admin") {
    return { ...result, error: "只有最高管理員可以執行這項操作" as const, scope: null };
  }
  return result;
}

function revalidateAdmin() {
  revalidatePath("/admin", "layout");
  revalidatePath("/offers");
  revalidatePath("/merchants");
  revalidatePath("/student", "layout");
  revalidatePath("/merchant", "layout");
}

function field(formData: FormData, name: string) {
  return String(formData.get(name) ?? "").trim();
}

export async function reviewStudentVerification(formData: FormData) {
  const { error, supabase, scope } = await requireAdmin();
  if (error || !scope) return { error: error ?? "需要管理員權限" };
  const id = field(formData, "id");
  const decision = field(formData, "decision");
  const note = field(formData, "note");
  if (!["verified", "rejected"].includes(decision)) return { error: "無效的審核結果" };
  if (decision === "rejected" && !note) return { error: "退回時請填寫原因" };

  const { data: row } = await supabase
    .from("student_verifications")
    .select("id, university_id")
    .eq("id", id)
    .maybeSingle();
  if (!row) return { error: "找不到驗證申請，或沒有審核權限" };
  if (scope.universityId && row.university_id !== scope.universityId) {
    return { error: "只能審核本校學生" };
  }

  const rpc = await supabase.rpc("admin_review_student_verification", {
    p_id: id,
    p_decision: decision,
    p_note: note,
  });
  if (rpc.error) return { error: workflowError(rpc.error.message) };
  revalidateAdmin();
  return { ok: true };
}

export async function syncStudentVerificationStatus(formData: FormData) {
  const { error, supabase, scope } = await requireAdmin();
  if (error || !scope) return { error: error ?? "需要管理員權限" };
  const rpc = await supabase.rpc("admin_sync_student_status", { p_id: field(formData, "id") });
  if (rpc.error) return { error: workflowError(rpc.error.message) };
  revalidateAdmin();
  return { ok: true };
}

export async function reviewMerchant(formData: FormData) {
  const { error, supabase, scope } = await requireSuperAdmin();
  if (error || !scope) return { error: error ?? "需要管理員權限" };
  const status = field(formData, "status");
  const note = field(formData, "note");
  if (!["approved", "rejected", "suspended"].includes(status)) return { error: "無效的商家狀態" };
  if (status === "rejected" && !note) return { error: "退回時請填寫原因" };
  const rpc = await supabase.rpc("admin_review_merchant", {
    p_id: field(formData, "id"),
    p_status: status,
    p_note: note,
  });
  if (rpc.error) return { error: workflowError(rpc.error.message) };
  revalidateAdmin();
  return { ok: true };
}

export async function reviewMerchantDeal(formData: FormData) {
  const { error, supabase, scope } = await requireSuperAdmin();
  if (error || !scope) return { error: error ?? "需要管理員權限" };
  const decision = field(formData, "decision");
  const note = field(formData, "note");
  if (!["approved", "rejected", "archived"].includes(decision)) return { error: "無效的審核結果" };
  if (decision === "rejected" && !note) return { error: "退回時請填寫原因" };
  const rpc = await supabase.rpc("review_merchant_deal", {
    p_offer_id: field(formData, "id"),
    p_decision: decision,
    p_note: note,
  });
  if (rpc.error) return { error: workflowError(rpc.error.message) };
  revalidateAdmin();
  return { ok: true };
}

export async function reviewCampusPartnership(formData: FormData) {
  const { error, supabase, scope } = await requireAdmin();
  if (error || !scope) return { error: error ?? "需要管理員權限" };
  const decision = field(formData, "decision");
  const note = field(formData, "note");
  const universityId = field(formData, "university_id");
  if (!["approved", "rejected"].includes(decision)) return { error: "無效的審核結果" };
  if (decision === "rejected" && !note) return { error: "退回時請填寫原因" };
  if (!universityId) return { error: "缺少合作學校" };
  if (scope.role !== "university_admin") return { error: "正式校園合作需由對應學校的管理員確認" };
  if (universityId !== scope.universityId) {
    return { error: "只能審核本校的特約優惠" };
  }
  const rpc = await supabase.rpc("review_campus_partnership", {
    p_offer_id: field(formData, "id"),
    p_university_id: universityId,
    p_decision: decision,
    p_note: note,
  });
  if (rpc.error) return { error: workflowError(rpc.error.message) };
  revalidateAdmin();
  return { ok: true };
}

export async function reviewSchoolAdmin(formData: FormData) {
  const { error, supabase, scope } = await requireSuperAdmin();
  if (error || !scope) return { error: error ?? "需要管理員權限" };
  const decision = field(formData, "decision");
  const note = field(formData, "note");
  if (!["approved", "rejected"].includes(decision)) return { error: "無效的審核結果" };
  if (decision === "rejected" && !note) return { error: "退回時請填寫原因" };
  const rpc = await supabase.rpc("admin_review_school_admin", {
    p_id: field(formData, "id"),
    p_decision: decision,
    p_note: note,
  });
  if (rpc.error) return { error: workflowError(rpc.error.message) };
  revalidateAdmin();
  return { ok: true };
}

export async function updateUserPermissions(formData: FormData) {
  const { error, supabase, scope } = await requireSuperAdmin();
  if (error || !scope) return { error: error ?? "需要管理員權限" };
  const userId = field(formData, "user_id");
  const role = field(formData, "role");
  const universityId = field(formData, "university_id");
  const studentStatus = field(formData, "student_status");
  if (!userId) return { error: "找不到這個使用者" };
  if (userId === scope.userId) return { error: "不能變更自己的角色" };
  if (!["student", "merchant", "university_admin"].includes(role)) return { error: "無效的角色" };
  if (role === "university_admin" && !universityId) return { error: "請選擇有效的學校" };
  if (studentStatus && !["unverified", "pending", "verified", "rejected"].includes(studentStatus)) {
    return { error: "無效的學生狀態" };
  }
  const rpc = await supabase.rpc("super_admin_update_user", {
    p_user_id: userId,
    p_role: role,
    p_university_id: role === "merchant" ? null : universityId || null,
    p_student_status: role === "student" ? studentStatus || null : null,
  });
  if (rpc.error) return { error: workflowError(rpc.error.message) };
  revalidateAdmin();
  return { ok: true };
}

export async function setSchoolAdmin(formData: FormData) {
  const { error, supabase, scope } = await requireSuperAdmin();
  if (error || !scope) return { error: error ?? "需要管理員權限" };
  const rpc = await supabase.rpc("admin_set_school_admin", {
    p_user_id: field(formData, "user_id"),
    p_university_id: field(formData, "university_id") || null,
  });
  if (rpc.error) return { error: workflowError(rpc.error.message) };
  revalidateAdmin();
  return { ok: true };
}
