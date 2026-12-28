"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { newPasswordProblem } from "@/lib/password-rules";
import { isUploadedPhoto } from "@/lib/content-photo-url";
import { commitPhoto, copyPhoto, freshPhoto, preparePhoto } from "@/lib/content-photos";
import { demoAccounts } from "@/lib/demo-accounts";
import { workflowError } from "@/lib/roles";
import { createClient } from "@/lib/supabase/server";

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

async function requireStudent() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "請先以學生身分登入" as const, supabase, user: null };
  const { data: profile } = await supabase
    .from("profiles")
    .select("role, university_id")
    .eq("id", user.id)
    .maybeSingle();
  if (profile?.role !== "student") {
    return { error: "只有學生帳號可以管理會員資料" as const, supabase, user: null, universityId: null };
  }
  return { error: null, supabase, user, universityId: profile.university_id as string | null };
}

async function storeProof(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  file: FormDataEntryValue | null,
) {
  if (!(file instanceof File) || file.size === 0) return { path: "" };
  if (!IMAGE_TYPES.includes(file.type)) return { error: "證明圖片請使用 JPG、PNG 或 WebP" };
  if (file.size > 5_242_880) return { error: "證明圖片需小於 5MB" };
  const path = `${userId}/proofs/${crypto.randomUUID()}`;
  const uploaded = await supabase.storage
    .from("submission-proofs")
    .upload(path, file, { contentType: file.type, upsert: false });
  if (uploaded.error) return { error: uploaded.error.message };
  return { path };
}

export async function updateStudentProfile(formData: FormData) {
  const { error, supabase, user } = await requireStudent();
  if (error || !user) return { error: error ?? "請先登入" };
  const displayName = String(formData.get("display_name") ?? "").trim();
  const universityId = String(formData.get("university_id") ?? "").trim();
  if (!displayName) return { error: "請填寫暱稱" };

  const avatar = formData.get("avatar");
  let avatarUrl: string | undefined;
  if (avatar instanceof File && avatar.size > 0) {
    if (!IMAGE_TYPES.includes(avatar.type)) return { error: "頭像請使用 JPG、PNG 或 WebP" };
    if (avatar.size > 2_097_152) return { error: "頭像需小於 2MB" };
    const path = `${user.id}/avatar`;
    const uploaded = await supabase.storage
      .from("avatars")
      .upload(path, avatar, { contentType: avatar.type, upsert: true });
    if (uploaded.error) return { error: uploaded.error.message };
    const { data } = supabase.storage.from("avatars").getPublicUrl(path);
    avatarUrl = `${data.publicUrl}?v=${Date.now()}`;
  }

  const { data: current } = await supabase
    .from("profiles")
    .select("student_status, university_id")
    .eq("id", user.id)
    .maybeSingle();
  const schoolLocked = current?.student_status === "verified" || current?.student_status === "pending";
  if (schoolLocked && universityId && universityId !== current?.university_id) {
    return { error: "驗證中或已驗證的學生不能自行更換學校" };
  }

  const patch: { display_name: string; university_id?: string | null; avatar_url?: string } = {
    display_name: displayName,
  };
  if (!schoolLocked) patch.university_id = universityId || null;
  if (avatarUrl) patch.avatar_url = avatarUrl;
  const saved = await supabase.from("profiles").update(patch).eq("id", user.id).select("id").maybeSingle();
  if (saved.error || !saved.data) return { error: workflowError(saved.error?.message ?? "無法更新會員資料") };
  revalidatePath("/student/profile");
  revalidatePath("/student");
  return { ok: true };
}

export async function updateStudentPassword(formData: FormData) {
  const { error, supabase, user } = await requireStudent();
  if (error || !user) return { error: error ?? "請先登入" };
  if (demoAccounts.some((account) => account.email === user.email)) {
    return { error: "公開測試帳號無法修改密碼" };
  }
  const password = String(formData.get("password") ?? "");
  const problem = newPasswordProblem(formData);
  if (problem) return { error: problem };
  const { error: authError } = await supabase.auth.updateUser({ password });
  if (authError) return { error: authError.message };
  return { ok: true };
}

export async function signOutStudent() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function toggleOfferFavorite(offerId: string) {
  const { error, supabase, user } = await requireStudent();
  if (error || !user) return { error: error ?? "請先登入" };
  const { data: existing } = await supabase
    .from("favorites")
    .select("offer_id")
    .eq("user_id", user.id)
    .eq("offer_id", offerId)
    .maybeSingle();
  const result = existing
    ? await supabase.from("favorites").delete().eq("user_id", user.id).eq("offer_id", offerId)
    : await supabase.from("favorites").insert({ user_id: user.id, offer_id: offerId });
  if (result.error) return { error: result.error.message };
  revalidatePath("/student/favorites");
  revalidatePath("/offers");
  return { ok: true, favorited: !existing };
}

function submissionPayload(formData: FormData) {
  const scope = String(formData.get("info_scope") ?? "campus");
  const name = String(formData.get("name_zh") ?? "").trim();
  const provider = String(formData.get("provider_name") ?? "").trim();
  const summary = String(formData.get("summary_zh") ?? "").trim();
  const eligibility = String(formData.get("eligibility_zh") ?? "").trim();
  const conditions = String(formData.get("conditions_zh") ?? "").trim();
  const howTo = String(formData.get("how_to_use_zh") ?? "").trim();
  const sourceUrl = String(formData.get("source_url") ?? "").trim();
  const universityId = String(formData.get("university_id") ?? "").trim();
  const offerCategoryId = String(formData.get("offer_category_id") ?? "").trim();
  const campusCategoryId = String(formData.get("campus_category_id") ?? "").trim();
  const openEnded = formData.get("open_ended") === "on" || formData.get("open_ended") === "true";
  const startsOn = String(formData.get("starts_on") ?? "").trim();
  const endsOn = String(formData.get("ends_on") ?? "").trim();
  const intent = String(formData.get("intent") ?? "pending");
  return {
    scope: scope === "nationwide" ? "nationwide" : "campus",
    name,
    provider,
    summary,
    eligibility,
    conditions,
    howTo,
    sourceUrl,
    universityId,
    offerCategoryId,
    campusCategoryId,
    openEnded,
    startsOn,
    endsOn,
    intent: intent === "draft" ? "draft" : "pending",
    nameEn: String(formData.get("name_en") ?? "").trim(),
    subcategoryId: String(formData.get("subcategory_id") ?? "").trim(),
    extra: String(formData.get("extra_note") ?? "").trim(),
  };
}

export async function saveStudentSubmission(formData: FormData) {
  const { error, supabase, user, universityId: ownSchoolId } = await requireStudent();
  if (error || !user) return { error: error ?? "請先登入" };
  const input = submissionPayload(formData);
  if (!input.name) return { error: "請填寫資訊名稱" };
  if (input.scope === "campus") {
    if (!ownSchoolId) return { error: "請先在會員資料設定就讀學校，才能投稿校園資源" };
    input.universityId = ownSchoolId;
  } else {
    input.universityId = "";
  }
  if (input.intent === "pending") {
    if (!input.provider || !input.summary || !input.eligibility || !input.conditions || !input.howTo) {
      return { error: "請填寫名稱、提供單位、內容、適用對象、條件與使用方式" };
    }
    if (input.scope === "nationwide" && !input.offerCategoryId) return { error: "請選擇分類" };
    if (input.scope === "campus" && !input.campusCategoryId) return { error: "請選擇分類" };
  }
  if (input.sourceUrl && !/^https?:\/\//i.test(input.sourceUrl)) {
    return { error: "官方來源網址請以 http:// 或 https:// 開頭" };
  }
  if (!input.openEnded && input.startsOn && input.endsOn && input.endsOn < input.startsOn) {
    return { error: "結束日期不能早於開始日期" };
  }

  const id = String(formData.get("id") ?? "").trim();
  let existingProof = "";
  let existingNameEn = "";
  let existingSubcategory: string | null = null;
  if (id) {
    const { data: existing } = await supabase
      .from("campus_resource_submissions")
      .select("proof_path, status, name_en, subcategory_id, campus_category_id")
      .eq("id", id)
      .eq("submitter_id", user.id)
      .maybeSingle();
    if (!existing) return { error: "找不到這則投稿" };
    if (!["draft", "pending", "revision_required", "rejected"].includes(existing.status)) {
      return { error: "這則投稿目前不能修改" };
    }
    existingProof = existing.proof_path ?? "";
    existingNameEn = existing.name_en ?? "";
    if (input.scope === "campus" && existing.campus_category_id === input.campusCategoryId) {
      existingSubcategory = existing.subcategory_id ?? null;
    }
  }

  const photo = await preparePhoto(formData);
  if (!photo.change) return { error: photo.error };
  const stored = await storeProof(supabase, user.id, formData.get("proof"));
  if (stored.error) return { error: stored.error };
  const proofPath = stored.path || existingProof;
  if (input.intent === "pending" && !input.sourceUrl && !proofPath) {
    return { error: "請提供官方網址，或上傳證明圖片" };
  }

  const row = {
    info_scope: input.scope,
    university_id: input.scope === "campus" ? input.universityId || null : null,
    offer_category_id: input.scope === "nationwide" ? input.offerCategoryId || null : null,
    campus_category_id: input.scope === "campus" ? input.campusCategoryId || null : null,
    subcategory_id: input.subcategoryId || existingSubcategory,
    submitter_id: user.id,
    name_zh: input.name,
    name_en: input.nameEn || existingNameEn,
    provider_name: input.provider,
    summary_zh: input.summary,
    eligibility_zh: input.eligibility,
    conditions_zh: input.conditions,
    how_to_use_zh: input.howTo,
    source_url: input.sourceUrl,
    starts_on: input.startsOn || null,
    ends_on: input.openEnded ? null : input.endsOn || null,
    open_ended: input.openEnded,
    proof_path: proofPath,
    extra_note: input.extra,
    status: input.intent,
  };

  const result = id
    ? await supabase
        .from("campus_resource_submissions")
        .update(row)
        .eq("id", id)
        .eq("submitter_id", user.id)
        .select("id")
        .single()
    : await supabase.from("campus_resource_submissions").insert(row).select("id").single();
  if (result.error || !result.data) return { error: result.error?.message ?? "無法儲存投稿" };
  const saved = await commitPhoto("submission", result.data.id, photo.change, true);
  revalidatePath("/student/submissions");
  revalidatePath(`/student/submissions/${result.data.id}`);
  revalidatePath("/student", "layout");
  revalidatePath("/admin/submissions");
  if (saved.error) return { error: saved.error, id: result.data.id as string, proofPath };
  return { ok: true, id: result.data.id as string, proofPath, photoUrl: saved.url };
}

export async function withdrawStudentSubmission(formData: FormData) {
  const { error, supabase, user } = await requireStudent();
  if (error || !user) return { error: error ?? "請先登入" };
  const id = String(formData.get("id") ?? "");
  const { error: updateError } = await supabase
    .from("campus_resource_submissions")
    .update({ status: "withdrawn" })
    .eq("id", id)
    .eq("submitter_id", user.id)
    .in("status", ["draft", "pending", "revision_required", "rejected"]);
  if (updateError) return { error: updateError.message };
  revalidatePath("/student");
  revalidatePath("/student/submissions");
  revalidatePath(`/student/submissions/${id}`);
  return { ok: true };
}

export async function requestSubmissionUpdate(formData: FormData) {
  const { error, supabase, user, universityId: ownSchoolId } = await requireStudent();
  if (error || !user) return { error: error ?? "請先登入" };
  const id = String(formData.get("id") ?? "");
  const { data: source } = await supabase
    .from("campus_resource_submissions")
    .select("*")
    .eq("id", id)
    .eq("submitter_id", user.id)
    .in("status", ["approved", "withdrawn"])
    .maybeSingle();
  if (!source) return { error: "只有已通過或已撤回的投稿可以重新編輯" };
  if (source.info_scope === "campus" && !ownSchoolId) {
    return { error: "請先在會員資料設定就讀學校，才能投稿校園資源" };
  }
  const withdrawn = source.status === "withdrawn";
  const revisesItem = withdrawn ? null : source.published_item_id ?? source.revises_item_id;
  const revisesOffer = withdrawn ? null : source.published_offer_id ?? source.revises_offer_id;
  if (!withdrawn && !revisesItem && !revisesOffer) return { error: "請從最新通過的版本提出更新" };
  const { data: created, error: insertError } = await supabase
    .from("campus_resource_submissions")
    .insert({
      info_scope: source.info_scope,
      university_id: source.info_scope === "campus" ? ownSchoolId : null,
      offer_category_id: source.offer_category_id,
      campus_category_id: source.campus_category_id,
      subcategory_id: source.subcategory_id,
      submitter_id: user.id,
      name_zh: source.name_zh,
      name_en: source.name_en,
      provider_name: source.provider_name,
      summary_zh: source.summary_zh,
      eligibility_zh: source.eligibility_zh,
      conditions_zh: source.conditions_zh,
      how_to_use_zh: source.how_to_use_zh,
      source_url: source.source_url,
      starts_on: source.starts_on,
      ends_on: source.ends_on,
      open_ended: source.open_ended,
      proof_path: source.proof_path ?? "",
      extra_note: source.extra_note,
      revises_item_id: revisesItem,
      revises_offer_id: revisesOffer,
      status: "draft",
    })
    .select("id")
    .single();
  if (insertError || !created) return { error: insertError?.message ?? "無法建立更新申請" };
  let sourcePhoto = "";
  if (revisesOffer) sourcePhoto = await freshPhoto("offer", revisesOffer);
  if (revisesItem) {
    const { data: item } = await supabase.from("campus_explore_items").select("cover_image_url").eq("id", revisesItem).maybeSingle();
    if (isUploadedPhoto(item?.cover_image_url)) sourcePhoto = item?.cover_image_url ?? "";
  }
  if (withdrawn) sourcePhoto = await freshPhoto("submission", source.id);
  if (sourcePhoto) await copyPhoto(sourcePhoto, "submission", created.id);
  revalidatePath("/student/submissions");
  redirect(`/student/submissions/${created.id}`);
}

export async function reportPublicOffer(formData: FormData) {
  const { error, supabase, user } = await requireStudent();
  if (error || !user) return { error: error ?? "請先登入" };
  const offerId = String(formData.get("offer_id") ?? "").trim();
  const reasonCode = String(formData.get("reason_code") ?? "other").trim() || "other";
  const detail = String(formData.get("detail") ?? "").trim();
  if (!offerId || (!detail && reasonCode === "other")) return { error: "請填寫回報說明" };
  const stored = await storeProof(supabase, user.id, formData.get("proof"));
  if (stored.error) return { error: stored.error };
  const { error: insertError } = await supabase.from("reports").insert({
    reporter_id: user.id,
    target_type: "offer",
    target_id: offerId,
    offer_id: offerId,
    reason: detail || reasonCode,
    reason_code: reasonCode,
    detail,
    proof_path: stored.path ?? "",
    status: "open",
  });
  if (insertError) return { error: insertError.message };
  revalidatePath("/admin/reports");
  revalidatePath("/student/reports");
  return { ok: true };
}

export async function markNotificationRead(formData: FormData) {
  const { error, supabase, user } = await requireStudent();
  if (error || !user) return { error: error ?? "請先登入" };
  const id = String(formData.get("id") ?? "");
  const { error: updateError } = await supabase
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", user.id);
  if (updateError) return { error: updateError.message };
  revalidatePath("/student", "layout");
  return { ok: true };
}

export async function markAllNotificationsRead() {
  const { error, supabase, user } = await requireStudent();
  if (error || !user) return { error: error ?? "請先登入" };
  const { error: updateError } = await supabase
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("user_id", user.id)
    .is("read_at", null);
  if (updateError) return { error: updateError.message };
  revalidatePath("/student", "layout");
  return { ok: true };
}
