"use server";

import { revalidatePath } from "next/cache";
import { commitPhoto, preparePhoto } from "@/lib/content-photos";
import { workflowError } from "@/lib/roles";
import { createClient } from "@/lib/supabase/server";

async function requireMerchant() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "請先登入" as const, supabase, user: null, merchant: null };
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profile?.role !== "merchant") {
    return { error: "需要商家權限" as const, supabase, user: null, merchant: null };
  }
  const { data: merchant } = await supabase
    .from("merchants")
    .select("id, name, status, slug, city")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!merchant) return { error: "找不到商家資料" as const, supabase, user, merchant: null };
  return { error: null, supabase, user, merchant };
}

function field(formData: FormData, name: string) {
  return String(formData.get(name) ?? "").trim();
}

function revalidateOffers() {
  revalidatePath("/merchant", "layout");
  revalidatePath("/admin", "layout");
  revalidatePath("/offers");
  revalidatePath("/");
}

export async function saveMerchantProfile(formData: FormData) {
  const { error, supabase, user, merchant } = await requireMerchant();
  if (error || !merchant || !user) return { error: error ?? "找不到商家資料" };
  const description = field(formData, "description");
  const name = field(formData, "name") || merchant.name;
  const photo = await preparePhoto(formData);
  if (!photo.change) return { error: photo.error };
  const { data, error: updateError } = await supabase
    .from("merchants")
    .update({
      name,
      address: field(formData, "address").slice(0, 200),
      city: field(formData, "city").slice(0, 40) || merchant.city,
      description,
      short_description: description.slice(0, 80),
    })
    .eq("id", merchant.id)
    .select("id")
    .maybeSingle();
  if (updateError || !data) return { error: workflowError(updateError?.message ?? "無法儲存商家資料") };
  await supabase.from("profiles").update({ display_name: name.slice(0, 80) }).eq("id", user.id);
  const saved = await commitPhoto("merchant", merchant.id, photo.change, true);
  revalidatePath("/");
  revalidatePath("/merchant", "layout");
  revalidatePath("/merchant/profile");
  revalidatePath("/merchants");
  revalidatePath(`/merchants/${merchant.slug}`);
  revalidatePath("/offers/[slug]", "page");
  if (saved.error) return { error: saved.error };
  return { ok: true, photoUrl: saved.url };
}

export async function resubmitMerchantApplication(formData: FormData) {
  const { error, supabase, merchant } = await requireMerchant();
  if (error || !merchant) return { error: error ?? "找不到商家資料" };
  const contactName = field(formData, "contact_name");
  const contactPhone = field(formData, "contact_phone");
  const note = field(formData, "application_note");
  if (!contactName || !contactPhone || !note) return { error: "請填寫聯絡人、電話與合作說明" };
  const rpc = await supabase.rpc("resubmit_merchant_application", {
    p_merchant_id: merchant.id,
    p_contact_name: contactName,
    p_contact_phone: contactPhone,
    p_note: note,
  });
  if (rpc.error) return { error: workflowError(rpc.error.message) };
  revalidatePath("/merchant", "layout");
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function saveMerchantOffer(formData: FormData) {
  const { error, supabase, merchant } = await requireMerchant();
  if (error || !merchant) return { error: error ?? "找不到商家資料" };
  if (merchant.status !== "approved") return { error: "商家尚未通過合作資格審核，不能建立優惠" };

  const offerId = field(formData, "offer_id") || null;
  const dealType = field(formData, "deal_type");
  if (dealType !== "merchant_deal" && dealType !== "campus_partnership") return { error: "請選擇優惠類型" };
  const starts = field(formData, "starts_at");
  const ends = field(formData, "ends_at");
  const stock = Number(field(formData, "stock_total"));
  const datePattern = /^\d{4}-\d{2}-\d{2}$/;
  if (!datePattern.test(starts) || !datePattern.test(ends)) return { error: "請設定活動期限" };
  if (ends < starts) return { error: "結束日不能早於開始日" };
  if (!Number.isInteger(stock) || stock <= 0) return { error: "發放數量需為正整數" };

  const allSchools = dealType === "merchant_deal" && field(formData, "school_scope") === "all";
  const schools = allSchools ? [] : [...new Set(formData.getAll("university_ids").map(String).filter(Boolean))];
  if (!allSchools && !schools.length) {
    return { error: dealType === "campus_partnership" ? "校級特約優惠至少要選擇一所合作學校" : "請至少選擇一所適用學校" };
  }
  const partnershipUnit = dealType === "campus_partnership" ? field(formData, "partnership_unit") : "";
  if (dealType === "campus_partnership" && !partnershipUnit) return { error: "請填寫合作的學校單位" };

  const terms = field(formData, "terms")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 12);

  const photo = await preparePhoto(formData);
  if (!photo.change) return { error: photo.error };

  const rpc = await supabase.rpc("save_merchant_offer", {
    p_offer_id: offerId,
    p_payload: {
      deal_type: dealType,
      title: field(formData, "title"),
      discount_label: field(formData, "discount_label"),
      description: field(formData, "description"),
      partnership_unit: partnershipUnit,
      category_id: field(formData, "category_id"),
      starts_at: `${starts}T00:00:00+08:00`,
      ends_at: `${ends}T23:59:59+08:00`,
      stock_total: stock,
      terms,
    },
    p_university_ids: schools,
    p_submit: field(formData, "intent") !== "draft",
  });
  if (rpc.error) return { error: workflowError(rpc.error.message) };
  const savedId = String(rpc.data ?? offerId ?? "");
  const saved = savedId ? await commitPhoto("offer", savedId, photo.change) : { error: undefined };
  revalidateOffers();
  revalidatePath("/offers/[slug]", "page");
  if (saved.error) return { error: saved.error, offerId: savedId };
  return { ok: true, offerId: savedId };
}

export async function archiveMerchantOffer(offerId: string) {
  const { error, supabase, merchant } = await requireMerchant();
  if (error || !merchant) return { error: error ?? "找不到商家資料" };
  const rpc = await supabase.rpc("archive_merchant_offer", { p_offer_id: offerId });
  if (rpc.error) return { error: workflowError(rpc.error.message) };
  revalidateOffers();
  return { ok: true };
}

function couponError(message: string) {
  const value = message.toLowerCase();
  if (value.includes("coupon_not_found")) return "找不到這組核銷碼";
  if (value.includes("coupon_not_claimable")) return "這張券已核銷或無法使用";
  if (value.includes("coupon_expired")) return "這張券已過期";
  if (value.includes("not_merchant_owner")) return "這張券不屬於你的店家";
  return workflowError(message);
}

export type CouponPreview = { code: string; title: string; discount_label: string; expires_at: string };

export async function previewCoupon(code: string): Promise<{ error?: string; coupon?: CouponPreview }> {
  const { error, supabase, merchant } = await requireMerchant();
  if (error || !merchant) return { error: error ?? "找不到商家資料" };
  const value = code.trim().toUpperCase();
  if (!value) return { error: "請輸入核銷碼" };
  const rpc = await supabase.rpc("preview_coupon", { p_code: value });
  if (rpc.error) return { error: couponError(rpc.error.message) };
  return { coupon: rpc.data as CouponPreview };
}

export async function redeemCoupon(code: string) {
  const { error, supabase, merchant } = await requireMerchant();
  if (error || !merchant) return { error: error ?? "找不到商家資料" };
  const value = code.trim().toUpperCase();
  if (!value) return { error: "請輸入核銷碼" };
  const { error: rpcError } = await supabase.rpc("redeem_coupon", { p_code: value });
  if (rpcError) return { error: couponError(rpcError.message) };
  revalidatePath("/merchant", "layout");
  revalidatePath("/student", "layout");
  revalidatePath("/admin");
  return { ok: true };
}
