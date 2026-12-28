"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

async function requireStudent() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "請先以學生身分登入" as const, supabase, user: null };
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();
  if (profile?.role !== "student") {
    return { error: "只有學生帳號可以收藏、投稿或回報" as const, supabase, user: null };
  }
  return { error: null, supabase, user };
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
  const { error, supabase, user } = await requireStudent();
  if (error || !user) return { error: error ?? "請先登入" };
  const name = String(formData.get("name_zh") ?? "").trim();
  const sourceUrl = String(formData.get("source_url") ?? "").trim();
  if (!name || !sourceUrl) return { error: "請填寫資源名稱與官方來源網址" };
  const { error: insertError } = await supabase.from("campus_resource_submissions").insert({
    university_id: String(formData.get("university_id") ?? ""),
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
  });
  if (insertError) return { error: insertError.message };
  revalidatePath("/admin/library-submissions");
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
  if (profile?.role !== "admin") return { error: "需要管理員權限" };

  const id = String(formData.get("id") ?? "");
  const decision = String(formData.get("decision") ?? "");
  const note = String(formData.get("note") ?? "").trim();
  if (decision !== "approved" && !note) return { error: "請填寫原因" };
  const mergeItem = String(formData.get("merge_item_id") ?? "").trim();
  const mergeOffer = String(formData.get("merge_offer_id") ?? "").trim();
  const { data: before } = await supabase
    .from("campus_resource_submissions")
    .select("submitter_id, name_zh, info_scope, university_id")
    .eq("id", id)
    .maybeSingle();
  if (!before) return { error: "找不到投稿，或沒有審核權限" };
  if (profile.university_id) {
    if (before.info_scope !== "campus" || before.university_id !== profile.university_id) {
      return { error: "只能審核本校的投稿" };
    }
    if (mergeOffer) return { error: "學校管理員不能合併到全站優惠" };
    if (mergeItem) {
      const { data: item } = await supabase.from("campus_explore_items").select("university_id").eq("id", mergeItem).maybeSingle();
      if (item?.university_id !== profile.university_id) return { error: "只能合併到本校的校園福利" };
    }
  }

  const { error: reviewError } = await supabase.rpc("admin_review_submission", {
    p_id: id,
    p_decision: decision,
    p_note: note,
    p_merge_item_id: mergeItem || null,
    p_merge_offer_id: mergeOffer || null,
  });
  if (reviewError) return { error: reviewError.message };

  if (before?.submitter_id) {
    const { pushLineForUser } = await import("@/lib/notify");
    const titles: Record<string, string> = {
      approved: "投稿已通過",
      revision_required: "投稿需要補充",
      rejected: "投稿未通過",
    };
    const title = titles[decision] ?? "投稿審核結果";
    const body =
      decision === "approved"
        ? `「${before.name_zh ?? "投稿"}」已公開。`
        : note || `「${before.name_zh ?? "投稿"}」審核結果：${decision}`;
    await pushLineForUser(
      before.submitter_id,
      title,
      body,
      `/student/submissions/${id}`,
    );
  }

  revalidatePath("/campus-life/fju");
  revalidatePath("/offers");
  revalidatePath("/admin/submissions");
  revalidatePath("/admin/library-submissions");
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
  if (profile?.role !== "admin") return { error: "需要管理員權限" };
  const id = String(formData.get("id") ?? "");
  const decision = String(formData.get("decision") ?? "");
  const { data: report } = await supabase
    .from("campus_resource_reports")
    .select("item_id, reporter_id")
    .eq("id", id)
    .maybeSingle();
  if (!report) return { error: "找不到回報" };
  if (profile.university_id) {
    const { data: item } = await supabase.from("campus_explore_items").select("university_id").eq("id", report.item_id).maybeSingle();
    if (item?.university_id !== profile.university_id) return { error: "只能處理本校的回報" };
  }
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

  if (report.reporter_id) {
    const { pushLineForUser } = await import("@/lib/notify");
    await pushLineForUser(
      report.reporter_id,
      "資訊回報已處理",
      decision === "confirmed" ? "感謝回報，相關資訊已更新。" : "感謝回報，我們已檢視此則內容。",
      "/student/reports",
    );
  }

  revalidatePath("/campus-life/fju");
  revalidatePath("/admin/library-submissions");
  revalidatePath("/student/notifications");
  return { ok: true };
}
