"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { writeAuditLog } from "@/lib/audit";
import { commitPhoto, deleteStandalonePhoto, preparePhoto, uploadStandalonePhoto } from "@/lib/content-photos";
import { DUAL_TAIPEI_REGIONS } from "@/lib/data/universities";
import { normalizeRole } from "@/lib/roles";
import { createClient } from "@/lib/supabase/server";

function schemaMessage(message: string) {
  return /title_en|body_en|schema cache|Could not find the/i.test(message)
    ? "資料庫尚未套用雙語與刪除設定。請在 Supabase SQL Editor 執行 supabase/migrations/20261228040000_bilingual_delete_audit.sql 後重新整理。"
    : message;
}

function toSlug(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

async function uniqueOfferSlug(
  supabase: Awaited<ReturnType<typeof createClient>>,
  slug: string,
  excludeId?: string,
) {
  let candidate = slug;
  for (let i = 2; i < 40; i += 1) {
    let query = supabase.from("offers").select("id").eq("slug", candidate);
    if (excludeId) query = query.neq("id", excludeId);
    const { data } = await query.maybeSingle();
    if (!data) return candidate;
    candidate = `${slug}-${i}`;
  }
  return `${slug}-${Date.now().toString(36)}`;
}

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("未登入");
  const { data: profile } = await supabase
    .from("profiles")
    .select("role, university_id")
    .eq("id", user.id)
    .maybeSingle();
  const role = normalizeRole(profile?.role, profile?.university_id);
  if (role !== "super_admin" && role !== "university_admin") throw new Error("需要管理員權限");
  return { supabase, user, role, universityId: role === "university_admin" ? (profile?.university_id as string) : null };
}

async function requireSuperAdmin() {
  const result = await requireAdmin();
  if (result.role !== "super_admin") throw new Error("只有最高管理員可以執行這項操作");
  return result;
}

export type AdminState = { error?: string; success?: string };

export async function upsertBrand(
  _prev: AdminState,
  formData: FormData,
): Promise<AdminState> {
  try {
    const { supabase, user } = await requireSuperAdmin();
    const id = String(formData.get("id") ?? "");
    const payload = {
      name_zh: String(formData.get("name_zh") ?? "").trim(),
      name_en: String(formData.get("name_en") ?? "").trim(),
      slug: String(formData.get("slug") ?? "").trim(),
      kind: String(formData.get("kind") ?? "public_info"),
      website_url: String(formData.get("website_url") ?? "").trim(),
      short_description: String(formData.get("short_description") ?? "").trim(),
      cover_tone: String(formData.get("cover_tone") ?? "mint"),
      is_published: formData.get("is_published") === "on",
      created_by: user.id,
      merchant_id: null as string | null,
    };

    if (!payload.name_zh || !payload.slug) {
      return { error: "請填寫品牌名稱與 slug" };
    }
    if (payload.kind === "partner_merchant") {
      return { error: "正式合作商家請透過商家審核流程建立，不可在此直接標示" };
    }

    const photo = await preparePhoto(formData);
    if (!photo.change) return { error: photo.error };

    const editable = {
      name_zh: payload.name_zh,
      name_en: payload.name_en,
      slug: payload.slug,
      website_url: payload.website_url,
      short_description: payload.short_description,
      is_published: payload.is_published,
    };
    const { data, error } = id
      ? await supabase.from("brands").update(editable).eq("id", id).select("id").maybeSingle()
      : await supabase.from("brands").insert(payload).select("id").maybeSingle();

    if (error || !data) return { error: error?.message ?? "找不到這個品牌" };
    const saved = await commitPhoto("brand", data.id, photo.change);
    revalidatePath("/admin/brands");
    revalidatePath("/offers");
    revalidatePath("/offers/[slug]", "page");
    if (saved.error) return { error: saved.error };
    return { success: "品牌已儲存" };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "儲存失敗" };
  }
}

export async function upsertCuratedOffer(
  _prev: AdminState,
  formData: FormData,
): Promise<AdminState> {
  let createdId: string | null = null;
  try {
    const { supabase, user } = await requireSuperAdmin();
    const id = String(formData.get("id") ?? "").trim();
    const endsRaw = String(formData.get("ends_at") ?? "").trim();
    const verifiedRaw = String(formData.get("last_verified_at") ?? "").trim();
    const title = String(formData.get("title") ?? "").trim();
    const rawSlug = String(formData.get("slug") ?? "").trim();
    const generatedSlug =
      toSlug(rawSlug) ||
      (id ? "" : toSlug(title) || `offer-${Date.now().toString(36)}`);
    const payload = {
      title,
      title_en: String(formData.get("title_en") ?? "").trim(),
      slug: generatedSlug,
      subtitle: String(formData.get("subtitle") ?? "").trim(),
      subtitle_en: String(formData.get("subtitle_en") ?? "").trim(),
      description: String(formData.get("description") ?? "").trim(),
      description_en: String(formData.get("description_en") ?? "").trim(),
      discount_label: String(formData.get("discount_label") ?? "").trim(),
      discount_label_en: String(formData.get("discount_label_en") ?? "").trim(),
      brand_id: String(formData.get("brand_id") ?? "") || null,
      category_id: String(formData.get("category_id") ?? "") || null,
      source_type: "admin_curated" as const,
      source_url: String(formData.get("source_url") ?? "").trim(),
      redemption_type: String(formData.get("redemption_type") ?? "external_link"),
      eligibility: String(formData.get("eligibility") ?? "").trim(),
      eligibility_en: String(formData.get("eligibility_en") ?? "").trim(),
      how_to_use: String(formData.get("how_to_use") ?? "").trim(),
      how_to_use_en: String(formData.get("how_to_use_en") ?? "").trim(),
      region_note: String(formData.get("region_note") ?? "台灣").trim(),
      official_promo_code:
        String(formData.get("official_promo_code") ?? "").trim() || null,
      starts_at: String(formData.get("starts_at") ?? "") || new Date().toISOString(),
      ends_at: endsRaw ? new Date(endsRaw).toISOString() : null,
      last_verified_at: verifiedRaw
        ? new Date(verifiedRaw).toISOString()
        : new Date().toISOString(),
      status: String(formData.get("status") ?? "draft"),
      merchant_id: null,
      is_featured: formData.get("is_featured") === "on",
      cover_tone: String(formData.get("cover_tone") ?? "mint"),
      terms: String(formData.get("terms") ?? "")
        .split("\n")
        .map((t) => t.trim())
        .filter(Boolean),
    };

    let studentOffer = false;
    let before: Record<string, unknown> | null = null;
    if (id) {
      const { data: existing } = await supabase
        .from("offers")
        .select("contribution_origin, title, status, discount_label, description")
        .eq("id", id)
        .maybeSingle();
      studentOffer = existing?.contribution_origin === "student";
      if (existing) before = { title: existing.title, status: existing.status, discount_label: existing.discount_label, description: existing.description };
    }
    const providerName = String(formData.get("provider_name") ?? "").trim().slice(0, 120);
    if (!payload.title || (!payload.brand_id && !(studentOffer && providerName))) {
      return { error: studentOffer ? "請填寫標題，並選擇品牌或填寫提供單位" : "請填寫標題與品牌" };
    }
    if (!payload.slug) {
      return { error: "請填寫網址代稱（slug）" };
    }
    if (payload.redemption_type === "platform_coupon") {
      return { error: "官方優惠不可使用平台核銷券" };
    }
    if (payload.status === "published" && !payload.discount_label) {
      return { error: "公開上架前必須填寫折扣／學生價標示" };
    }
    if (payload.status === "published" && ((!payload.source_url && !studentOffer) || !verifiedRaw)) {
      return { error: "公開上架前必須填寫官方來源網址與查證日期" };
    }
    if (
      payload.status === "published" &&
      payload.redemption_type === "official_code" &&
      !payload.official_promo_code
    ) {
      return { error: "使用官方優惠碼時，公開上架前必須填寫優惠碼" };
    }

    if (id) {
      const { data: taken } = await supabase
        .from("offers")
        .select("id")
        .eq("slug", payload.slug)
        .neq("id", id)
        .maybeSingle();
      if (taken) return { error: "這個網址代稱已被使用，請改一個 slug" };
    } else {
      payload.slug = await uniqueOfferSlug(supabase, payload.slug);
    }

    const photo = await preparePhoto(formData);
    if (!photo.change) return { error: photo.error };

    const { cover_tone, ...editable } = payload;
    const updatePayload = {
      ...editable,
      ...(formData.get("cover_tone") ? { cover_tone } : {}),
      ...(studentOffer ? { provider_name: providerName } : {}),
    };
    const { data, error } = id
      ? await supabase
          .from("offers")
          .update(updatePayload)
          .eq("id", id)
          .eq("source_type", "admin_curated")
          .select("id")
          .maybeSingle()
      : await supabase
          .from("offers")
          .insert({ ...payload, cover_tone, stock_total: 0, stock_remaining: 0, claim_count: 0, created_by: user.id })
          .select("id")
          .maybeSingle();

    if (error) return { error: schemaMessage(error.message) };
    if (!data?.id) return { error: "找不到這筆官方優惠，或沒有權限修改" };
    const saved = await commitPhoto("offer", data.id, photo.change);
    revalidatePath("/");

    await writeAuditLog({
      action: id ? "update_curated_offer" : "create_curated_offer",
      entityType: "offer",
      entityId: data.id,
      meta: {
        title: payload.title,
        status: payload.status,
        before,
        after: { title: payload.title, title_en: payload.title_en, status: payload.status, discount_label: payload.discount_label, description: payload.description },
      },
    });

    await supabase.from("offer_verification_logs").insert({
      offer_id: data.id,
      verified_by: user.id,
      verified_at: payload.last_verified_at,
      source_url: payload.source_url,
      note: String(formData.get("verify_note") ?? "後台更新查證"),
      snapshot: {
        title: payload.title,
        discount_label: payload.discount_label,
        source_url: payload.source_url,
      },
    });

    revalidatePath("/admin/curated-offers");
    revalidatePath("/offers");
    revalidatePath(`/offers/${payload.slug}`);
    if (saved.error && id) return { error: saved.error };
    if (!id) createdId = data.id;
    else return { success: "官方優惠已儲存" };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "儲存失敗" };
  }
  if (createdId) redirect(`/super-admin/curated-offers?edit=${createdId}`);
  return { success: "官方優惠已儲存" };
}

export async function saveAnnouncement(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const { supabase, user } = await requireSuperAdmin();
    const id = String(formData.get("id") ?? "").trim();
    const title = String(formData.get("title") ?? "").trim();
    const body = String(formData.get("body") ?? "").trim();
    const titleEn = String(formData.get("title_en") ?? "").trim();
    const bodyEn = String(formData.get("body_en") ?? "").trim();
    const published = formData.get("is_published") === "on";
    if (!title || !body) return { error: "請填寫公告標題與內容" };
    const photo = await preparePhoto(formData);
    if (!photo.change) return { error: photo.error };
    const now = new Date().toISOString();
    const { data: previous } = id
      ? await supabase.from("announcements").select("title, body, is_published").eq("id", id).maybeSingle()
      : { data: null };
    const payload = { title, body, title_en: titleEn, body_en: bodyEn, is_published: published, published_at: published ? now : null, updated_at: now };
    const { data, error } = id
      ? await supabase.from("announcements").update(payload).eq("id", id).select("id").maybeSingle()
      : await supabase.from("announcements").insert({ ...payload, created_by: user.id }).select("id").maybeSingle();
    if (error || !data) return { error: error?.message ? schemaMessage(error.message) : "無法儲存公告" };
    await writeAuditLog({
      action: "save_announcement",
      entityType: "announcement",
      entityId: data.id,
      meta: { title, published, before: previous, after: { title, title_en: titleEn, body, body_en: bodyEn, is_published: published } },
    });
    revalidatePath("/admin/announcements");
    const saved = await commitPhoto("announcement", data.id, photo.change);
    revalidatePath("/student");
    if (saved.error) return { error: saved.error };
    return { success: "公告已儲存" };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "儲存失敗" };
  }
}

export async function saveCategory(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const { supabase } = await requireSuperAdmin();
    const id = String(formData.get("id") ?? "").trim();
    const payload = {
      name_zh: String(formData.get("name_zh") ?? "").trim(),
      name_en: String(formData.get("name_en") ?? "").trim(),
      description_zh: String(formData.get("description_zh") ?? "").trim(),
      sort_order: Number(formData.get("sort_order") ?? 0) || 0,
    };
    if (!payload.name_zh) return { error: "請填寫分類名稱" };
    const slug = toSlug(String(formData.get("slug") ?? ""));
    if (!id && !slug) return { error: "請填寫英文代稱" };
    const photo = await preparePhoto(formData);
    if (!photo.change) return { error: photo.error };
    const { data, error } = id
      ? await supabase.from("categories").update(payload).eq("id", id).select("id, slug").maybeSingle()
      : await supabase.from("categories").insert({ ...payload, slug }).select("id, slug").maybeSingle();
    if (error || !data) return { error: error?.message ?? "無法儲存分類" };
    const saved = await commitPhoto("category", data.slug, photo.change);
    revalidatePath("/");
    await writeAuditLog({ action: "save_category", entityType: "category", entityId: data.id, meta: { name: payload.name_zh } });
    revalidatePath("/admin/categories");
    revalidatePath("/offers");
    if (saved.error) return { error: saved.error };
    return { success: "分類已儲存" };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "儲存失敗" };
  }
}

export async function saveUniversity(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const { supabase } = await requireSuperAdmin();
    const id = String(formData.get("id") ?? "").trim();
    const region = String(formData.get("region") ?? "").trim();
    const payload = {
      name_zh: String(formData.get("name_zh") ?? "").trim().slice(0, 80),
      name_en: String(formData.get("name_en") ?? "").trim().slice(0, 120),
      email_domain: String(formData.get("email_domain") ?? "").trim().replace(/^@/, "").slice(0, 120),
      region,
      area_label_zh: String(formData.get("area_label_zh") ?? "").trim().slice(0, 60),
      is_active: formData.get("is_active") === "on",
      explore_open: formData.get("explore_open") === "on",
    };
    if (!payload.name_zh) return { error: "請填寫學校名稱" };
    if (!(DUAL_TAIPEI_REGIONS as readonly string[]).includes(region)) return { error: "請選擇台北市或新北市" };
    const slug = toSlug(String(formData.get("slug") ?? "") || payload.name_en);
    if (!id && !slug) return { error: "請填寫英文代稱" };
    const { data, error } = id
      ? await supabase.from("universities").update(payload).eq("id", id).select("id").maybeSingle()
      : await supabase.from("universities").insert({ ...payload, city: region, slug }).select("id").maybeSingle();
    if (error || !data) return { error: error?.message ?? "無法儲存學校資料" };
    await writeAuditLog({ action: id ? "save_university" : "create_university", entityType: "university", entityId: data.id, meta: payload });
    revalidatePath("/admin/universities");
    revalidatePath("/campus-life");
    revalidatePath("/register/student");
    return { success: id ? "學校資料已儲存" : "學校已新增" };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "儲存失敗" };
  }
}

export async function upsertCampusExploreItem(
  _prev: AdminState,
  formData: FormData,
): Promise<AdminState> {
  let nextHref = "";
  try {
    const { supabase, user, universityId } = await requireAdmin();
    const id = String(formData.get("id") ?? "").trim();
    const status = String(formData.get("status") ?? "draft");
    const sourceUrl = String(formData.get("source_url") ?? "").trim();
    const verifiedRaw = String(formData.get("verified_at") ?? "").trim();
    const latRaw = String(formData.get("lat") ?? "").trim();
    const lngRaw = String(formData.get("lng") ?? "").trim();
    let address = String(formData.get("address") ?? "").trim();
    let lat = latRaw ? Number(latRaw) : null;
    let lng = lngRaw ? Number(lngRaw) : null;

    if (address && (lat == null || lng == null || Number.isNaN(lat) || Number.isNaN(lng))) {
      const { geocodeAddress, hasGoogleMapsKey } = await import("@/lib/google-maps");
      const geo = hasGoogleMapsKey()
        ? await geocodeAddress(address).catch(() => null)
        : await import("@/lib/osm-geocode")
            .then((m) => m.geocodeOsm(address))
            .catch(() => null);
      if (geo) {
        address = geo.address;
        lat = geo.lat;
        lng = geo.lng;
      }
    }

    const payload = {
      university_id: String(formData.get("university_id") ?? "").trim(),
      category_id: String(formData.get("category_id") ?? "").trim(),
      area_id: String(formData.get("area_id") ?? "").trim() || null,
      slug: String(formData.get("slug") ?? "").trim(),
      name_zh: String(formData.get("name_zh") ?? "").trim(),
      name_en: String(formData.get("name_en") ?? "").trim(),
      summary_zh: String(formData.get("summary_zh") ?? "").trim(),
      summary_en: String(formData.get("summary_en") ?? "").trim(),
      description_zh: String(formData.get("description_zh") ?? "").trim(),
      description_en: String(formData.get("description_en") ?? "").trim(),
      address,
      lat: lat != null && !Number.isNaN(lat) ? lat : null,
      lng: lng != null && !Number.isNaN(lng) ? lng : null,
      show_map: formData.get("show_map") === "on",
      source_url: sourceUrl,
      verified_at: verifiedRaw || null,
      open_hours: String(formData.get("open_hours") ?? "").trim(),
      price_range: String(formData.get("price_range") ?? "").trim(),
      cover_image_url: "",
      image_credit: String(formData.get("image_credit") ?? "").trim(),
      brand_name_zh: String(formData.get("brand_name_zh") ?? "").trim(),
      discount_label: String(formData.get("discount_label") ?? "").trim(),
      discount_label_en: String(formData.get("discount_label_en") ?? "").trim(),
      eligibility_zh: String(formData.get("eligibility_zh") ?? "").trim(),
      eligibility_en: String(formData.get("eligibility_en") ?? "").trim(),
      how_to_use_zh: String(formData.get("how_to_use_zh") ?? "").trim(),
      how_to_use_en: String(formData.get("how_to_use_en") ?? "").trim(),
      period_note_zh: String(formData.get("period_note_zh") ?? "").trim(),
      deal_kind:
        String(formData.get("deal_kind") ?? "public_info").trim() === "partner"
          ? "partner"
          : "public_info",
      search_text: String(formData.get("search_text") ?? "").trim(),
      status,
      updated_at: new Date().toISOString(),
    };

    // A map needs a place: no coordinates and no address means nothing to show.
    if (payload.lat == null || payload.lng == null) {
      payload.lat = null;
      payload.lng = null;
    }
    if (payload.show_map && payload.lat == null && !payload.address) {
      payload.show_map = false;
    }

    if (universityId) {
      if (id) {
        const { data: existing } = await supabase
          .from("campus_explore_items")
          .select("university_id")
          .eq("id", id)
          .maybeSingle();
        if (!existing || existing.university_id !== universityId) {
          return { error: "只能編輯自己學校的文章" };
        }
      }
      payload.university_id = universityId;
    }

    if (!payload.university_id || !payload.category_id || !payload.slug || !payload.name_zh) {
      return { error: "請填寫學校、分類、slug 與名稱" };
    }
    if (status === "published" && (!sourceUrl || !verifiedRaw)) {
      return { error: "公開上架前必須填寫官方來源網址與查證日期" };
    }
    if (status === "published" && !payload.discount_label) {
      return { error: "公開上架前必須填寫折扣／學生專屬價格標示" };
    }

    const photo = await preparePhoto(formData);
    if (!photo.change) return { error: photo.error };
    const { data: previous } = id
      ? await supabase.from("campus_explore_items").select("cover_image_url, name_zh, status, summary_zh, discount_label").eq("id", id).maybeSingle()
      : { data: null };
    const previousCover = previous?.cover_image_url ?? "";
    payload.cover_image_url = photo.change.action === "remove" ? "" : previousCover;

    const { data: saved, error } = id
      ? await supabase.from("campus_explore_items").update(payload).eq("id", id).select("id").maybeSingle()
      : await supabase.from("campus_explore_items").insert({ ...payload, created_by: user.id }).select("id").maybeSingle();

    if (error) return { error: schemaMessage(error.message) };
    if (!saved) return { error: "找不到這筆校園福利，或沒有權限修改" };
    let photoError = "";
    if (photo.change.action === "upload") {
      try {
        const uploadedCover = await uploadStandalonePhoto("campus", saved.id, photo.change);
        const updated = await supabase.from("campus_explore_items").update({ cover_image_url: uploadedCover }).eq("id", saved.id);
        if (updated.error) {
          await deleteStandalonePhoto(uploadedCover);
          throw new Error(updated.error.message);
        }
        payload.cover_image_url = uploadedCover;
      } catch {
        photoError = "內容已儲存，但照片上傳失敗，請重新編輯並上傳照片";
      }
    }
    if (previousCover && previousCover !== payload.cover_image_url) await deleteStandalonePhoto(previousCover);
    await writeAuditLog({
      action: id ? "update_campus_benefit" : "create_campus_benefit",
      entityType: "campus_explore_item",
      entityId: saved.id,
      meta: {
        title: payload.name_zh,
        status,
        university_id: payload.university_id,
        before: previous ? { name_zh: previous.name_zh, status: previous.status, summary_zh: previous.summary_zh, discount_label: previous.discount_label } : null,
        after: { name_zh: payload.name_zh, name_en: payload.name_en, status, summary_zh: payload.summary_zh, summary_en: payload.summary_en, discount_label: payload.discount_label },
      },
    });

    const { data: school } = await supabase
      .from("universities")
      .select("slug")
      .eq("id", payload.university_id)
      .maybeSingle();
    const schoolSlug = school?.slug || "fju";
    revalidatePath("/admin/campus-explore");
    revalidatePath("/campus-life");
    revalidatePath(`/campus-life/${schoolSlug}`);
    if (payload.slug) {
      revalidatePath(`/campus-life/${schoolSlug}/${payload.slug}`);
    }
    if (id) return photoError ? { error: photoError } : { success: "校園優惠已儲存" };
    nextHref = `${universityId ? "/admin" : "/super-admin"}/campus-explore?edit=${saved.id}`;
  } catch (e) {
    return { error: e instanceof Error ? e.message : "儲存失敗" };
  }
  redirect(nextHref);
}

export async function updateMerchantDeal(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const { supabase } = await requireSuperAdmin();
    const id = String(formData.get("id") ?? "").trim();
    const title = String(formData.get("title") ?? "").trim().slice(0, 120);
    const discount = String(formData.get("discount_label") ?? "").trim().slice(0, 60);
    const description = String(formData.get("description") ?? "").trim().slice(0, 2000);
    const starts = String(formData.get("starts_at") ?? "").trim();
    const ends = String(formData.get("ends_at") ?? "").trim();
    const datePattern = /^\d{4}-\d{2}-\d{2}$/;
    if (!title || !discount || !description) return { error: "請填寫標題、折扣標示與活動說明" };
    if (!datePattern.test(starts) || !datePattern.test(ends) || ends < starts) return { error: "請確認活動期限" };
    const photo = await preparePhoto(formData);
    if (!photo.change) return { error: photo.error };
    const terms = String(formData.get("terms") ?? "")
      .split(/\r?\n/)
      .map((line) => line.trim().slice(0, 200))
      .filter(Boolean)
      .slice(0, 12);
    const { data: current } = await supabase
      .from("offers")
      .select("merchant_id")
      .eq("id", id)
      .eq("source_type", "merchant")
      .maybeSingle();
    const { data: merchant } = current?.merchant_id
      ? await supabase.from("merchants").select("name").eq("id", current.merchant_id).maybeSingle()
      : { data: null };
    const { data, error } = await supabase
      .from("offers")
      .update({
        title,
        discount_label: discount,
        description,
        terms,
        category_id: String(formData.get("category_id") ?? "") || null,
        starts_at: `${starts}T00:00:00+08:00`,
        ends_at: `${ends}T23:59:59+08:00`,
        provider_name: merchant?.name ?? undefined,
        subtitle: merchant?.name ?? undefined,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .eq("source_type", "merchant")
      .select("id, slug")
      .maybeSingle();
    if (error || !data) return { error: error?.message ?? "找不到這則商家優惠" };
    const saved = await commitPhoto("offer", data.id, photo.change);
    await writeAuditLog({ action: "update_merchant_offer", entityType: "offer", entityId: data.id, meta: { title } });
    revalidatePath("/admin", "layout");
    revalidatePath("/merchant", "layout");
    revalidatePath("/offers");
    revalidatePath(`/offers/${data.slug}`);
    revalidatePath("/");
    if (saved.error) return { error: saved.error };
    return { success: "商家優惠已更新" };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "儲存失敗" };
  }
}

export async function updateMerchantInfo(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const { supabase } = await requireSuperAdmin();
    const id = String(formData.get("id") ?? "").trim();
    const name = String(formData.get("name") ?? "").trim().slice(0, 120);
    const description = String(formData.get("description") ?? "").trim();
    if (!name) return { error: "請填寫商家名稱" };
    const photo = await preparePhoto(formData);
    if (!photo.change) return { error: photo.error };
    const { data, error } = await supabase
      .from("merchants")
      .update({
        name,
        address: String(formData.get("address") ?? "").trim().slice(0, 200),
        description,
        short_description: description.slice(0, 80),
      })
      .eq("id", id)
      .select("id, slug")
      .maybeSingle();
    if (error || !data) return { error: error?.message ?? "找不到這間商家" };
    const saved = await commitPhoto("merchant", data.id, photo.change);
    await writeAuditLog({ action: "update_merchant", entityType: "merchant", entityId: data.id, meta: { name } });
    revalidatePath("/admin/merchants");
    revalidatePath("/merchant/profile");
    revalidatePath("/merchants");
    revalidatePath(`/merchants/${data.slug}`);
    revalidatePath("/");
    if (saved.error) return { error: saved.error };
    return { success: "商家資料已更新" };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "儲存失敗" };
  }
}

export async function deleteCuratedOffer(formData: FormData) {
  const { supabase } = await requireSuperAdmin();
  const id = String(formData.get("id") ?? "").trim();
  const { data: offer } = await supabase
    .from("offers")
    .select("id, title, status, slug")
    .eq("id", id)
    .eq("source_type", "admin_curated")
    .maybeSingle();
  if (!offer) return;
  const { count } = await supabase.from("coupons").select("id", { count: "exact", head: true }).eq("offer_id", id);
  if (count) throw new Error("這則優惠已有人領券，請改為封存，不要刪除");
  const { error } = await supabase.from("offers").delete().eq("id", id).eq("source_type", "admin_curated");
  if (error) throw new Error(schemaMessage(error.message));
  await commitPhoto("offer", id, { action: "remove" });
  await writeAuditLog({
    action: "delete_curated_offer",
    entityType: "offer",
    entityId: id,
    meta: { before: { title: offer.title, status: offer.status, slug: offer.slug }, after: null },
  });
  revalidatePath("/admin/curated-offers");
  revalidatePath("/offers");
  revalidatePath("/");
  redirect("/super-admin/curated-offers");
}

export async function deleteAnnouncement(formData: FormData) {
  const { supabase } = await requireSuperAdmin();
  const id = String(formData.get("id") ?? "").trim();
  const { data: row } = await supabase.from("announcements").select("id, title, body, is_published").eq("id", id).maybeSingle();
  if (!row) return;
  const { error } = await supabase.from("announcements").delete().eq("id", id);
  if (error) throw new Error(schemaMessage(error.message));
  await commitPhoto("announcement", id, { action: "remove" });
  await writeAuditLog({
    action: "delete_announcement",
    entityType: "announcement",
    entityId: id,
    meta: { before: { title: row.title, body: row.body, is_published: row.is_published }, after: null },
  });
  revalidatePath("/admin/announcements");
  revalidatePath("/student");
}

export async function deleteCampusBenefit(formData: FormData) {
  const { supabase, universityId } = await requireAdmin();
  const id = String(formData.get("id") ?? "").trim();
  const { data: item } = await supabase
    .from("campus_explore_items")
    .select("id, name_zh, status, university_id, slug, cover_image_url")
    .eq("id", id)
    .maybeSingle();
  if (!item) return;
  if (universityId && item.university_id !== universityId) throw new Error("只能刪除自己學校的文章");
  const { error } = await supabase.from("campus_explore_items").delete().eq("id", id);
  if (error) throw new Error(schemaMessage(error.message));
  if (item.cover_image_url) await deleteStandalonePhoto(item.cover_image_url);
  await writeAuditLog({
    action: "delete_campus_benefit",
    entityType: "campus_explore_item",
    entityId: id,
    meta: { before: { name_zh: item.name_zh, status: item.status, university_id: item.university_id }, after: null },
  });
  revalidatePath("/admin/campus-explore");
  revalidatePath("/campus-life");
  redirect(universityId ? "/admin/campus-explore" : `/super-admin/campus-explore?school=${item.university_id}`);
}
