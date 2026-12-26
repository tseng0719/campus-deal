import "server-only";
import { createServiceClient, hasServiceRoleKey } from "@/lib/supabase/admin";
import type { StudentStatus } from "@/lib/student-status";

type ProfilePatch = {
  display_name?: string;
  university_id?: string | null;
  avatar_url?: string;
  student_status?: StudentStatus;
};

export async function updateOwnProfile(
  userId: string,
  patch: Omit<ProfilePatch, "student_status">,
  userUpdate: PromiseLike<{ error: { message: string } | null; data: { id: string } | null }>,
) {
  const first = await userUpdate;
  if (!first.error && first.data) return { error: null as string | null };
  if (!hasServiceRoleKey()) return { error: first.error?.message ?? "無法更新會員資料" };
  const service = createServiceClient();
  const retry = await service.from("profiles").update(patch).eq("id", userId).select("id").maybeSingle();
  if (retry.error || !retry.data) {
    return { error: retry.error?.message ?? first.error?.message ?? "無法更新會員資料" };
  }
  return { error: null };
}

export async function syncStudentProfileStatus(input: {
  userId: string;
  status: StudentStatus;
  universityId?: string | null;
}) {
  if (!hasServiceRoleKey()) {
    return { error: "伺服器尚未設定可寫入學生狀態的金鑰" };
  }
  const service = createServiceClient();
  const patch: ProfilePatch = { student_status: input.status };
  if (input.universityId) patch.university_id = input.universityId;
  const { data, error } = await service
    .from("profiles")
    .update(patch)
    .eq("id", input.userId)
    .eq("role", "student")
    .select("id, student_status")
    .maybeSingle();
  if (error || !data) return { error: error?.message ?? "無法更新學生狀態" };
  if (data.student_status !== input.status) return { error: "學生狀態沒有寫入成功" };
  return { error: null };
}

export async function notifyStudent(input: {
  userId: string;
  kind: string;
  titleZh: string;
  titleEn: string;
  bodyZh: string;
  bodyEn: string;
  href?: string;
}) {
  if (!hasServiceRoleKey()) return;
  const service = createServiceClient();
  await service.from("notifications").insert({
    user_id: input.userId,
    kind: input.kind,
    title_zh: input.titleZh,
    title_en: input.titleEn,
    body_zh: input.bodyZh,
    body_en: input.bodyEn,
    href: input.href ?? "/student/verification",
  });
}
