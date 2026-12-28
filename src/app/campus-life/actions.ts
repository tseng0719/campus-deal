"use server";

import { revalidatePath } from "next/cache";
import { isUploadedPhoto } from "@/lib/content-photo-url";
import { commitPhoto, copyPhoto, deleteStandalonePhoto, freshPhoto, preparePhoto } from "@/lib/content-photos";
import { normalizeRole, workflowError } from "@/lib/roles";
import { createClient } from "@/lib/supabase/server";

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
    return { error: "只有學生帳號可以收藏、投稿或回報" as const, supabase, user: null, universityId: null };
  }
  return { error: null, supabase, user, universityId: profile.university_id as string | null };
}

export async function toggleCampusFavorite(itemId: string) {
  const { error, supabase, user } = await requireStudent();
  if (error || !user) return { error: error ?? "請先登入" };
  const { data: existing } = await supabase
    .from("campus_resource_favorites")
    .select("item_id")
    .eq("user_id", user.id)
    .eq("item_id", itemId)
    .maybeSingle();
  const result = existing
    ? await supabase
        .from("campus_resource_favorites")
        .delete()
        .eq("user_id", user.id)
        .eq("item_id", itemId)
    : await supabase
        .from("campus_resource_favorites")
        .insert({ user_id: user.id, item_id: itemId });
  if (result.error) return { error: result.error.message };
  revalidatePath("/campus-life/fju");
  revalidatePath("/student/favorites");
  return { ok: true, favorited: !existing };
}

export async function submitCampusResource(formData: FormData) {
  const { error, supabase, user, universityId } = await requireStudent();
  if (error || !user) return { error: error ?? "請先登入" };
  if (!universityId) return { error: "請先在會員資料設定就讀學校，才能投稿校園資源" };
  const name = String(formData.get("name_zh") ?? "").trim();
  const sourceUrl = String(formData.get("source_url") ?? "").trim();
  if (!name || !sourceUrl) return { error: "請填寫資源名稱與官方來源網址" };
  const photo = await preparePhoto(formData);
  if (!photo.change) return { error: photo.error };
  const { data: created, error: insertError } = await supabase.from("campus_resource_submissions").insert({
    university_id: universityId,
    subcategory_id: String(formData.get("subcategory_id") ?? "") || null,
    submitter_id: user.id,
    name_zh: name,
    name_en: String(formData.get("name_en") ?? "").trim(),
    summary_zh: String(formData.get("summary_zh") ?? "").trim(),
    eligibility_zh: String(formData.get("eligibility_zh") ?? "").trim(),
    conditions_zh: String(formData.get("conditions_zh") ?? "").trim(),
    how_to_use_zh: String(formData.get("how_to_use_zh") ?? "").trim(),
    source_url: sourceUrl,
    status: "pending",
  }).select("id").single();
  if (insertError || !created) return { error: insertError?.message ?? "無法送出投稿" };
  const saved = await commitPhoto("submission", created.id, photo.change);
  revalidatePath("/admin/library-submissions");
  if (saved.error) return { error: saved.error };
  return { ok: true };
}

export async function reportCampusResource(formData: FormData) {
  const { error, supabase, user } = await requireStudent();
  if (error || !user) return { error: error ?? "請先登入" };
  const reasonCode = String(formData.get("reason_code") ?? "other").trim() || "other";
  const detail = String(formData.get("detail") ?? formData.get("reason") ?? "").trim();
  const itemId = String(formData.get("item_id") ?? "").trim();
  if ((!detail && reasonCode === "other") || !itemId) return { error: "請填寫回報說明" };
  const proof = formData.get("proof");
  let proofPath = "";
  if (proof instanceof File && proof.size > 0) {
    if (!["image/jpeg", "image/png", "image/webp"].includes(proof.type)) {
      return { error: "證明圖片請使用 JPG、PNG 或 WebP" };
    }
    if (proof.size > 5_242_880) return { error: "證明圖片需小於 5MB" };
    proofPath = `${user.id}/reports/${crypto.randomUUID()}`;
    const uploaded = await supabase.storage
      .from("submission-proofs")
      .upload(proofPath, proof, { contentType: proof.type, upsert: false });
    if (uploaded.error) return { error: uploaded.error.message };
  }
  const { error: insertError } = await supabase.from("campus_resource_reports").insert({
    item_id: itemId,
    reporter_id: user.id,
    reason: detail || reasonCode,
    reason_code: reasonCode,
    detail,
    proof_path: proofPath,
    status: "pending",
  });
  if (insertError) return { error: insertError.message };
  revalidatePath("/admin/library-submissions");
  return { ok: true };
}

export async function reviewCampusSubmission(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "未登入" };
  const { data: profile } = await supabase
    .from("profiles")
    .select("role, university_id")
    .eq("id", user.id)
    .maybeSingle();
  const role = normalizeRole(profile?.role, profile?.university_id);

  const id = String(formData.get("id") ?? "");
  const decision = String(formData.get("decision") ?? "");
  const note = String(formData.get("note") ?? "").trim();
  if (decision !== "approved" && !note) return { error: "請填寫原因" };
  const { data: before } = await supabase
    .from("campus_resource_submissions")
    .select("submitter_id, name_zh, info_scope, university_id, status, revises_offer_id, revises_item_id")
    .eq("id", id)
    .maybeSingle();
  if (!before) return { error: "找不到投稿，或沒有審核權限" };
  if (before.info_scope === "campus") {
    if (role !== "university_admin" || profile?.university_id !== before.university_id) {
      return { error: "校級投稿由學校管理員審核" };
    }
  } else if (role !== "super_admin") {
    return { error: "全台投稿由最高管理員審核" };
  }

  const { error: reviewError } = await supabase.rpc("admin_review_submission", {
    p_id: id,
    p_decision: decision,
    p_note: note,
    p_merge_item_id: null,
    p_merge_offer_id: null,
  });
  if (reviewError) return { error: workflowError(reviewError.message) };

  if (decision === "approved" && before.status !== "approved") {
    const { data: published } = await supabase
      .from("campus_resource_submissions")
      .select("published_offer_id, published_item_id")
      .eq("id", id)
      .maybeSingle();
    const photoUrl = await freshPhoto("submission", id);
    const offerId = published?.published_offer_id as string | null | undefined;
    const itemId = published?.published_item_id as string | null | undefined;
    if (offerId) {
      if (photoUrl) await copyPhoto(photoUrl, "offer", offerId);
      else if (before.revises_offer_id === offerId && (await freshPhoto("offer", offerId))) {
        await commitPhoto("offer", offerId, { action: "remove" });
      }
    } else if (itemId && (photoUrl || before.revises_item_id === itemId)) {
      const { data: item } = await supabase.from("campus_explore_items").select("cover_image_url").eq("id", itemId).maybeSingle();
      const previous = item?.cover_image_url ?? "";
      const next = photoUrl ? await copyPhoto(photoUrl, "campus", itemId, false) : "";
      if (next || (!photoUrl && isUploadedPhoto(previous))) {
        const updated = await supabase.from("campus_explore_items").update({ cover_image_url: next }).eq("id", itemId);
        if (updated.error) await deleteStandalonePhoto(next);
        else await deleteStandalonePhoto(previous);
      }
    }
    revalidatePath("/campus-life", "layout");
    revalidatePath("/offers/[slug]", "page");
    revalidatePath("/");
  }

  revalidatePath("/campus-life/fju");
  revalidatePath("/offers");
  revalidatePath("/admin/submissions");
  revalidatePath("/admin/library-submissions");
  revalidatePath("/super-admin/submissions");
  revalidatePath("/student/submissions");
  revalidatePath("/student/notifications");
  return { ok: true };
}

export async function reviewCampusReport(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "未登入" };
  const { data: profile } = await supabase
    .from("profiles")
    .select("role, university_id")
    .eq("id", user.id)
    .maybeSingle();
  if (normalizeRole(profile?.role, profile?.university_id) !== "super_admin") {
    return { error: "只有最高管理員可以執行這項操作" };
  }
  const id = String(formData.get("id") ?? "");
  const decision = String(formData.get("decision") ?? "");
  const { data: report } = await supabase
    .from("campus_resource_reports")
    .select("item_id, reporter_id")
    .eq("id", id)
    .maybeSingle();
  if (!report) return { error: "找不到回報" };
  if (decision === "confirmed") {
    await supabase
      .from("campus_explore_items")
      .update({ resource_status: "expired", updated_at: new Date().toISOString() })
      .eq("id", report.item_id);
  }
  const { error } = await supabase
    .from("campus_resource_reports")
    .update({
      status: decision === "confirmed" ? "confirmed" : "dismissed",
      handled_by: user.id,
      handled_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/campus-life/fju");
  revalidatePath("/admin/library-submissions");
  revalidatePath("/student/notifications");
  return { ok: true };
}
