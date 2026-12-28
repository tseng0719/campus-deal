"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { writeAuditLog } from "@/lib/audit";
import { createClient } from "@/lib/supabase/server";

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
  if (profile?.role !== "admin") throw new Error("需要管理員權限");
  return { supabase, user, universityId: profile.university_id as string | null };
}

async function requireSuperAdmin() {
  const result = await requireAdmin();
  if (result.universityId) throw new Error("只有最高管理員可以執行這項操作");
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

    const { error } = id
      ? await supabase.from("brands").update(payload).eq("id", id)
      : await supabase.from("brands").insert(payload);

    if (error) return { error: error.message };
    revalidatePath("/admin/brands");
    revalidatePath("/offers");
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
      slug: generatedSlug,
      subtitle: String(formData.get("subtitle") ?? "").trim(),
      description: String(formData.get("description") ?? "").trim(),
      discount_label: String(formData.get("discount_label") ?? "").trim(),
      brand_id: String(formData.get("brand_id") ?? "") || null,
      category_id: String(formData.get("category_id") ?? "") || null,
      source_type: "admin_curated" as const,
      source_url: String(formData.get("source_url") ?? "").trim(),
      redemption_type: String(formData.get("redemption_type") ?? "external_link"),
      eligibility: String(formData.get("eligibility") ?? "").trim(),
      how_to_use: String(formData.get("how_to_use") ?? "").trim(),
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

    if (!payload.title || !payload.brand_id) {
      return { error: "請填寫標題與品牌" };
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
    if (payload.status === "published" && (!payload.source_url || !verifiedRaw)) {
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

    const { cover_tone, ...editable } = payload;
    const updatePayload = formData.get("cover_tone")
      ? { ...editable, cover_tone }
      : editable;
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

    if (error) return { error: error.message };
    if (!data?.id) return { error: "找不到這筆官方優惠，或沒有權限修改" };

    await writeAuditLog({
      action: id ? "update_curated_offer" : "create_curated_offer",
      entityType: "offer",
      entityId: data.id,
      meta: { title: payload.title, status: payload.status },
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
    if (!id) createdId = data.id;
    else return { success: "官方優惠已儲存" };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "儲存失敗" };
  }
  if (createdId) redirect(`/admin/curated-offers?edit=${createdId}`);
  return { success: "官方優惠已儲存" };
}

export async function saveAnnouncement(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const { supabase, user } = await requireSuperAdmin();
    const id = String(formData.get("id") ?? "").trim();
    const title = String(formData.get("title") ?? "").trim();
    const body = String(formData.get("body") ?? "").trim();
    const published = formData.get("is_published") === "on";
    if (!title || !body) return { error: "請填寫公告標題與內容" };
    const now = new Date().toISOString();
    const payload = { title, body, is_published: published, published_at: published ? now : null, updated_at: now };
    const { data, error } = id
      ? await supabase.from("announcements").update(payload).eq("id", id).select("id").maybeSingle()
      : await supabase.from("announcements").insert({ ...payload, created_by: user.id }).select("id").maybeSingle();
    if (error || !data) return { error: error?.message ?? "無法儲存公告" };
    await writeAuditLog({ action: "save_announcement", entityType: "announcement", entityId: data.id, meta: { title, published } });
    revalidatePath("/admin/announcements");
    revalidatePath("/student");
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
    const { data, error } = id
      ? await supabase.from("categories").update(payload).eq("id", id).select("id").maybeSingle()
      : await supabase.from("categories").insert({ ...payload, slug }).select("id").maybeSingle();
    if (error || !data) return { error: error?.message ?? "無法儲存分類" };
    await writeAuditLog({ action: "save_category", entityType: "category", entityId: data.id, meta: { name: payload.name_zh } });
    revalidatePath("/admin/categories");
    revalidatePath("/offers");
    return { success: "分類已儲存" };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "儲存失敗" };
  }
}

export async function saveUniversity(_prev: AdminState, formData: FormData): Promise<AdminState> {
  try {
    const { supabase } = await requireSuperAdmin();
    const id = String(formData.get("id") ?? "").trim();
    const payload = {
      name_zh: String(formData.get("name_zh") ?? "").trim(),
      name_en: String(formData.get("name_en") ?? "").trim(),
      email_domain: String(formData.get("email_domain") ?? "").trim(),
      is_active: formData.get("is_active") === "on",
    };
    if (!id || !payload.name_zh) return { error: "請填寫學校名稱" };
    const { data, error } = await supabase.from("universities").update(payload).eq("id", id).select("id").maybeSingle();
    if (error || !data) return { error: error?.message ?? "無法儲存學校資料" };
    await writeAuditLog({ action: "save_university", entityType: "university", entityId: data.id, meta: payload });
    revalidatePath("/admin/universities");
    return { success: "學校資料已儲存" };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "儲存失敗" };
  }
}

export async function upsertCampusExploreItem(
  _prev: AdminState,
  formData: FormData,
): Promise<AdminState> {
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
      description_zh: String(formData.get("description_zh") ?? "").trim(),
      address,
      lat: lat != null && !Number.isNaN(lat) ? lat : null,
      lng: lng != null && !Number.isNaN(lng) ? lng : null,
      show_map: formData.get("show_map") === "on",
      source_url: sourceUrl,
      verified_at: verifiedRaw || null,
      open_hours: String(formData.get("open_hours") ?? "").trim(),
      price_range: String(formData.get("price_range") ?? "").trim(),
      cover_image_url: String(formData.get("cover_image_url") ?? "").trim(),
      image_credit: String(formData.get("image_credit") ?? "").trim(),
      brand_name_zh: String(formData.get("brand_name_zh") ?? "").trim(),
      discount_label: String(formData.get("discount_label") ?? "").trim(),
      eligibility_zh: String(formData.get("eligibility_zh") ?? "").trim(),
      how_to_use_zh: String(formData.get("how_to_use_zh") ?? "").trim(),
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

    const { data: saved, error } = id
      ? await supabase.from("campus_explore_items").update(payload).eq("id", id).select("id").maybeSingle()
      : await supabase.from("campus_explore_items").insert({ ...payload, created_by: user.id }).select("id").maybeSingle();

    if (error) return { error: error.message };
    if (!saved) return { error: "找不到這筆校園福利，或沒有權限修改" };
    await writeAuditLog({
      action: id ? "update_campus_benefit" : "create_campus_benefit",
      entityType: "campus_explore_item",
      entityId: saved.id,
      meta: { title: payload.name_zh, status, university_id: payload.university_id },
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
    return { success: "校園優惠已儲存" };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "儲存失敗" };
  }
}
