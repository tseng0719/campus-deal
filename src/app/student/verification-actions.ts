"use server";

import { revalidatePath } from "next/cache";
import { notifyStudent, syncStudentProfileStatus } from "@/lib/student-status-write";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient, hasServiceRoleKey } from "@/lib/supabase/admin";

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

function revalidateStudentIdentity() {
  revalidatePath("/student");
  revalidatePath("/student/verification");
  revalidatePath("/student/profile");
  revalidatePath("/student/coupons");
  revalidatePath("/student/notifications");
  revalidatePath("/admin/verifications");
  revalidatePath("/admin/members");
  revalidatePath("/admin");
  revalidatePath("/offers");
}

async function saveVerificationRow(input: {
  userId: string;
  existingId?: string;
  payload: Record<string, unknown>;
}) {
  const supabase = await createClient();
  const query = input.existingId
    ? supabase.from("student_verifications").update(input.payload).eq("id", input.existingId).eq("user_id", input.userId)
    : supabase.from("student_verifications").insert(input.payload);
  const first = await query.select("id, status").maybeSingle();
  if (!first.error && first.data) return { error: null as string | null, id: first.data.id };
  if (!hasServiceRoleKey()) {
    return { error: first.error?.message ?? "無法寫入驗證申請", id: "" };
  }
  const service = createServiceClient();
  const retryQuery = input.existingId
    ? service.from("student_verifications").update(input.payload).eq("id", input.existingId).eq("user_id", input.userId)
    : service.from("student_verifications").insert(input.payload);
  const retry = await retryQuery.select("id, status").maybeSingle();
  if (retry.error || !retry.data) {
    return { error: retry.error?.message ?? first.error?.message ?? "無法寫入驗證申請", id: "" };
  }
  return { error: null, id: retry.data.id };
}

export async function submitStudentVerification(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "請先登入" };
  const { data: profile } = await supabase
    .from("profiles")
    .select("role, student_status")
    .eq("id", user.id)
    .maybeSingle();
  if (profile?.role !== "student") return { error: "只有學生可以提交身分驗證" };
  if (profile.student_status === "verified") return { error: "你已完成學生驗證" };

  const universityId = String(formData.get("university_id") ?? "").trim();
  const studentId = String(formData.get("student_id_number") ?? "").trim();
  const note = String(formData.get("note") ?? "").trim();
  if (!universityId) return { error: "請選擇學校" };
  if (!studentId) return { error: "請填寫學號" };

  const { data: existing } = await supabase
    .from("student_verifications")
    .select("id, status, document_path")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (existing?.status === "verified") return { error: "你已完成學生驗證" };

  let documentPath = "";
  const file = formData.get("document");
  if (file instanceof File && file.size > 0) {
    if (!IMAGE_TYPES.includes(file.type)) return { error: "證明圖片請使用 JPG、PNG 或 WebP" };
    if (file.size > 5_242_880) return { error: "證明圖片需小於 5MB" };
    documentPath = `${user.id}/proofs/${crypto.randomUUID()}`;
    const uploaded = await supabase.storage
      .from("submission-proofs")
      .upload(documentPath, file, { contentType: file.type, upsert: false });
    if (uploaded.error) return { error: uploaded.error.message };
  }

  const proofPath = documentPath || existing?.document_path || "";
  if (!proofPath) return { error: "請上傳學生證或在學證明" };

  const payload = {
    user_id: user.id,
    university_id: universityId,
    student_id_number: studentId,
    note,
    document_path: proofPath,
    status: "pending",
    review_note: "",
    reviewed_by: null,
    reviewed_at: null,
  };

  const saved = await saveVerificationRow({
    userId: user.id,
    existingId: existing && existing.status !== "verified" ? existing.id : undefined,
    payload,
  });
  if (saved.error) return { error: saved.error };

  const profilePending = await supabase
    .from("profiles")
    .update({ student_status: "pending", university_id: universityId })
    .eq("id", user.id)
    .select("id, student_status")
    .maybeSingle();
  if (profilePending.error || profilePending.data?.student_status !== "pending") {
    const synced = await syncStudentProfileStatus({
      userId: user.id,
      status: "pending",
      universityId,
    });
    void synced.error;
  }

  await notifyStudent({
    userId: user.id,
    kind: "verification_submitted",
    titleZh: "學生驗證已送出",
    titleEn: "Student verification submitted",
    bodyZh: "管理員審核通過後，即可領取合作商家優惠券。",
    bodyEn: "You can claim partner coupons after an admin approves your student status.",
  });

  revalidateStudentIdentity();
  return { ok: true };
}
