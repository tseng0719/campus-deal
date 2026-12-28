"use server";

import { revalidatePath } from "next/cache";
import { writeAuditLog } from "@/lib/audit";
import { notifyStudent } from "@/lib/student-status-write";
import { createClient } from "@/lib/supabase/server";

async function requireMerchant() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "請先登入" as const, supabase, user: null, merchant: null };
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profile?.role !== "merchant" && profile?.role !== "admin") {
    return { error: "需要商家權限" as const, supabase, user: null, merchant: null };
  }
  const { data: merchant } = await supabase
    .from("merchants")
    .select("id, name, status, slug")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!merchant) return { error: "找不到商家資料" as const, supabase, user, merchant: null };
  return { error: null, supabase, user, merchant };
}

function slugify(value: string) {
  return (
    value
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9\u4e00-\u9fff]+/gi, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 48) || "offer"
  );
}

export async function saveMerchantProfile(formData: FormData) {
  const { error, supabase, merchant } = await requireMerchant();
  if (error || !merchant) return { error: error ?? "找不到商家資料" };
  const { error: updateError } = await supabase
    .from("merchants")
    .update({
      name: String(formData.get("name") ?? "").trim() || merchant.name,
      address: String(formData.get("address") ?? "").trim(),
      description: String(formData.get("description") ?? "").trim(),
      short_description: String(formData.get("description") ?? "").trim().slice(0, 80),
    })
    .eq("id", merchant.id);
  if (updateError) return { error: updateError.message };
  revalidatePath("/merchant/profile");
  revalidatePath("/merchants");
  return { ok: true };
}

export async function createMerchantOffer(formData: FormData) {
  const { error, supabase, user, merchant } = await requireMerchant();
  if (error || !merchant || !user) return { error: error ?? "找不到商家資料" };
  if (merchant.status !== "approved") return { error: "商家尚未通過審核，不能建立優惠" };

  const title = String(formData.get("title") ?? "").trim();
  const discount = String(formData.get("discount_label") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const categoryId = String(formData.get("category_id") ?? "").trim();
  const starts = String(formData.get("starts_at") ?? "").trim();
  const ends = String(formData.get("ends_at") ?? "").trim();
  const stock = Number(formData.get("stock_total") ?? 0);
  if (!title || !discount || !description || !categoryId || !starts || !ends || stock <= 0) {
    return { error: "請完整填寫優惠資料與發放數量" };
  }

  const { data, error: insertError } = await supabase
    .from("offers")
    .insert({
      merchant_id: merchant.id,
      category_id: categoryId,
      slug: `${slugify(title)}-${Date.now().toString(36)}`,
      title,
      subtitle: merchant.name,
      description,
      discount_label: discount,
      terms: [],
      starts_at: `${starts}T00:00:00+08:00`,
      ends_at: `${ends}T23:59:59+08:00`,
      stock_total: stock,
      stock_remaining: stock,
      claim_count: 0,
      status: "draft",
      source_type: "merchant",
      redemption_type: "platform_coupon",
      eligibility: "已驗證的 Campus Deal 學生會員",
      how_to_use: "領券後向店員出示核銷碼",
      created_by: user.id,
      provider_name: merchant.name,
    })
    .select("id")
    .maybeSingle();
  if (insertError) return { error: insertError.message };
  await writeAuditLog({
    action: "create_partner_offer_draft",
    entityType: "offer",
    entityId: data?.id ?? merchant.id,
    meta: { title },
  });
  revalidatePath("/merchant/offers");
  revalidatePath("/admin/offers");
  revalidatePath("/admin");
  return { ok: true };
}

export async function redeemCoupon(formData: FormData) {
  const { error, supabase, merchant } = await requireMerchant();
  if (error || !merchant) return { error: error ?? "找不到商家資料" };
  const code = String(formData.get("code") ?? "").trim();
  if (!code) return { error: "請輸入核銷碼" };
  const { error: rpcError } = await supabase.rpc("redeem_coupon", { p_code: code });
  if (rpcError) {
    const message = rpcError.message.toLowerCase();
    if (message.includes("coupon_not_found")) return { error: "找不到這組核銷碼" };
    if (message.includes("coupon_not_claimable")) return { error: "這張券已使用或無法核銷" };
    if (message.includes("coupon_expired")) return { error: "這張券已過期" };
    if (message.includes("not_merchant_owner")) return { error: "這張券不屬於你的店家" };
    return { error: rpcError.message };
  }
  const { data: redeemed } = await supabase
    .from("coupons")
    .select("user_id, offers(title)")
    .eq("code", code.toUpperCase())
    .maybeSingle();
  if (redeemed?.user_id) {
    const offer = Array.isArray(redeemed.offers) ? redeemed.offers[0] : redeemed.offers;
    const title = offer?.title || "優惠券";
    await notifyStudent({
      userId: redeemed.user_id,
      kind: "coupon_redeemed",
      titleZh: "優惠券已使用",
      titleEn: "Coupon redeemed",
      bodyZh: `「${title}」已完成核銷。`,
      bodyEn: `Your coupon for "${title}" was redeemed.`,
      href: "/student/coupons?view=used",
    });
  }
  revalidatePath("/merchant/redeem");
  revalidatePath("/merchant/redemptions");
  revalidatePath("/merchant");
  revalidatePath("/student/coupons");
  revalidatePath("/admin");
  return { ok: true };
}
