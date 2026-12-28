"use server";

import { revalidatePath } from "next/cache";
import { workflowError } from "@/lib/roles";
import { notifyStudent } from "@/lib/student-status-write";
import { createClient } from "@/lib/supabase/server";
import { hasWorkflowSchema } from "@/lib/workflow-schema";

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
    .select("id, status, document_path, university_id")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (existing?.status === "verified") return { error: "你已完成學生驗證" };
  if (existing?.status === "pending" && existing.university_id !== universityId) {
    return { error: "審核中不能更換學校，請等待審核結果" };
  }

  let documentPath = "";
  const file = formData.get("document");
  if (file instanceof File && file.size > 0) {
    if (!IMAGE_TYPES.includes(file.type)) return { error: "證明圖片請使用 JPG、PNG 或 WebP" };
    if (file.size > 5_242_880) return { error: "證明圖片需小於 5MB" };
    const privateBucket = await hasWorkflowSchema();
    documentPath = `${user.id}/${privateBucket ? "student-docs" : "proofs"}/${crypto.randomUUID()}`;
    const uploaded = await supabase.storage
      .from(privateBucket ? "student-docs" : "submission-proofs")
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

  const query = existing
    ? supabase.from("student_verifications").update(payload).eq("id", existing.id).eq("user_id", user.id)
    : supabase.from("student_verifications").insert(payload);
  const saved = await query.select("id").maybeSingle();
  if (saved.error || !saved.data) {
    return { error: workflowError(saved.error?.message ?? "無法寫入驗證申請") };
  }

  await notifyStudent({
    userId: user.id,
    kind: "verification_submitted",
    titleZh: "學生驗證已送出",
    titleEn: "Student verification submitted",
    bodyZh: "學校管理員審核通過後，即可領取需要學生身分的優惠券。",
    bodyEn: "You can claim student coupons after your school admin approves your status.",
  });

  revalidateStudentIdentity();
  return { ok: true };
}
