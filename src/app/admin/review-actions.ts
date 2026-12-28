"use server";

import { revalidatePath } from "next/cache";
import { writeAuditLog } from "@/lib/audit";
import { normalizeRole } from "@/lib/roles";
import { createClient } from "@/lib/supabase/server";

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "未登入" as const, supabase, user: null };
  const { data: profile } = await supabase.from("profiles").select("role, university_id").eq("id", user.id).maybeSingle();
  if (normalizeRole(profile?.role, profile?.university_id) !== "super_admin") {
    return { error: "只有最高管理員可以執行這項操作" as const, supabase, user: null };
  }
  return { error: null, supabase, user, schoolId: null as string | null };
}

export async function resolveBenefitReport(formData: FormData) {
  const { error, supabase, user, schoolId } = await requireAdmin();
  if (error || !user) return { error: error ?? "未登入" };
  const kind = String(formData.get("kind") ?? "");
  const id = String(formData.get("id") ?? "");
  const decision = String(formData.get("decision") ?? "");
  const note = String(formData.get("note") ?? "").trim();
  const sourceUrl = String(formData.get("source_url") ?? "").trim();
  const unpublish = formData.get("unpublish") === "on";
  if (!["in_review", "resolved", "dismissed"].includes(decision)) return { error: "無效的處理狀態" };
  if (decision !== "in_review" && !note) return { error: "請填寫處理結果" };

  if (kind === "campus") {
    const { data: report } = await supabase
      .from("campus_resource_reports")
      .select("item_id")
      .eq("id", id)
      .maybeSingle();
    if (!report) return { error: "找不到回報" };
    if (schoolId) {
      const { data: item } = await supabase
        .from("campus_explore_items")
        .select("university_id")
        .eq("id", report.item_id)
        .maybeSingle();
      if (item?.university_id !== schoolId) return { error: "只能處理本校的回報" };
    }
    if (sourceUrl) {
      await supabase.from("campus_explore_items").update({ source_url: sourceUrl }).eq("id", report.item_id);
    }
    if (unpublish) {
      await supabase
        .from("campus_explore_items")
        .update({ status: "archived", resource_status: "expired" })
        .eq("id", report.item_id);
    }
    const { error: updateError } = await supabase
      .from("campus_resource_reports")
      .update({
        status: decision,
        resolution_note: note,
        handled_by: user.id,
        handled_at: new Date().toISOString(),
      })
      .eq("id", id);
    if (updateError) return { error: updateError.message };
  } else {
    if (schoolId) return { error: "只有最高管理員可以處理全站優惠回報" };
    const status = decision === "in_review" ? "reviewing" : decision;
    const { data: report } = await supabase.from("reports").select("offer_id").eq("id", id).maybeSingle();
    if (!report) return { error: "找不到回報" };
    if (report.offer_id && sourceUrl) {
      await supabase.from("offers").update({ source_url: sourceUrl }).eq("id", report.offer_id);
    }
    if (report.offer_id && unpublish) {
      await supabase.from("offers").update({ status: "archived" }).eq("id", report.offer_id);
    }
    const { error: updateError } = await supabase
      .from("reports")
      .update({
        status,
        resolution_note: note,
        handled_by: user.id,
        handled_at: new Date().toISOString(),
      })
      .eq("id", id);
    if (updateError) return { error: updateError.message };
  }

  await writeAuditLog({
    action: `resolve_report_${decision}`,
    entityType: kind === "campus" ? "campus_resource_report" : "report",
    entityId: id,
    meta: { note },
  });
  revalidatePath("/admin/reports");
  revalidatePath("/admin/audit-logs");
  revalidatePath("/admin");
  revalidatePath("/student/reports");
  revalidatePath("/campus-life/fju");
  revalidatePath("/offers");
  return { ok: true };
}
