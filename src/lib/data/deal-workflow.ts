import "server-only";
import { redirect } from "next/navigation";
import { loadPhotos } from "@/lib/content-photos";
import { dealTypeOf, type DealType } from "@/lib/offers/deal-type";
import { adminHref } from "@/lib/roles";
import { createClient } from "@/lib/supabase/server";

export type WorkflowSchool = { id: string; name: string; nameEn: string; status: string };
export type WorkflowReview = { universityId: string | null; decision: string; note: string; createdAt: string };

export type WorkflowOffer = {
  id: string;
  slug: string;
  title: string;
  titleEn: string;
  description: string;
  descriptionEn: string;
  discountLabel: string;
  discountLabelEn: string;
  categoryId: string;
  terms: string[];
  status: string;
  dealType: DealType;
  partnershipUnit: string;
  startsAt: string;
  endsAt: string;
  stockTotal: number;
  stockRemaining: number;
  claimCount: number;
  merchantName: string;
  merchantSlug: string;
  submittedAt: string;
  photoUrl: string;
  schools: WorkflowSchool[];
  reviews: WorkflowReview[];
};

type OfferRow = {
  id: string;
  slug: string;
  title: string;
  title_en?: string | null;
  description: string | null;
  description_en?: string | null;
  discount_label: string;
  discount_label_en?: string | null;
  category_id: string | null;
  terms: string[] | null;
  status: string;
  source_type: string;
  deal_type?: string | null;
  partnership_unit?: string | null;
  starts_at: string;
  ends_at: string | null;
  stock_total: number;
  stock_remaining: number;
  claim_count: number | null;
  provider_name: string | null;
  submitted_at?: string | null;
  merchants?: { name: string; slug?: string } | { name: string; slug?: string }[] | null;
};

export function one<T>(value: T | T[] | null | undefined): T | null {
  return Array.isArray(value) ? value[0] ?? null : value ?? null;
}

export async function loadWorkflowOffers(filter: {
  merchantId?: string;
  dealType?: DealType;
  offerId?: string;
  statuses?: string[];
}): Promise<WorkflowOffer[]> {
  const supabase = await createClient();
  let query = supabase
    .from("offers")
    .select("*, merchants(name, slug)")
    .eq("source_type", "merchant")
    .order("updated_at", { ascending: false });
  if (filter.merchantId) query = query.eq("merchant_id", filter.merchantId);
  if (filter.dealType) query = query.eq("deal_type", filter.dealType);
  if (filter.offerId) query = query.eq("id", filter.offerId);
  if (filter.statuses) query = query.in("status", filter.statuses);
  const { data } = await query;
  const rows = (data ?? []) as OfferRow[];
  if (!rows.length) return [];
  const ids = rows.map((row) => row.id);

  const [{ data: links }, { data: reviews }, photo] = await Promise.all([
    supabase.from("offer_universities").select("*, universities(name_zh, name_en)").in("offer_id", ids),
    supabase
      .from("offer_reviews")
      .select("offer_id, university_id, decision, note, created_at")
      .in("offer_id", ids)
      .order("created_at", { ascending: false }),
    loadPhotos(),
  ]);

  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    title: row.title,
    titleEn: row.title_en ?? "",
    description: row.description ?? "",
    descriptionEn: row.description_en ?? "",
    discountLabel: row.discount_label,
    discountLabelEn: row.discount_label_en ?? "",
    categoryId: row.category_id ?? "",
    terms: row.terms ?? [],
    status: row.status,
    dealType: dealTypeOf(row.source_type, row.deal_type),
    partnershipUnit: row.partnership_unit ?? "",
    startsAt: row.starts_at,
    endsAt: row.ends_at ?? "",
    stockTotal: row.stock_total,
    stockRemaining: row.stock_remaining,
    claimCount: row.claim_count ?? 0,
    merchantName: one(row.merchants)?.name || row.provider_name || "合作商家",
    merchantSlug: one(row.merchants)?.slug ?? "",
    submittedAt: row.submitted_at ?? "",
    photoUrl: photo("offer", row.id),
    schools: (links ?? [])
      .filter((link) => link.offer_id === row.id)
      .map((link) => ({
        id: link.university_id as string,
        name: one(link.universities as { name_zh: string; name_en?: string } | { name_zh: string; name_en?: string }[] | null)?.name_zh ?? "學校",
        nameEn: one(link.universities as { name_zh: string; name_en?: string } | { name_zh: string; name_en?: string }[] | null)?.name_en ?? "",
        status: (link.review_status as string | undefined) ?? "approved",
      })),
    reviews: (reviews ?? [])
      .filter((review) => review.offer_id === row.id)
      .map((review) => ({
        universityId: review.university_id,
        decision: review.decision,
        note: review.note,
        createdAt: review.created_at,
      })),
  }));
}

export async function loadOwnMerchant() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/merchant");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profile?.role !== "merchant") redirect("/");
  const { data: merchant } = await supabase
    .from("merchants")
    .select("id, name, status, slug, address, city, description")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return { supabase, user, merchant };
}

export async function loadReviewQueue(schoolId: string | null) {
  const supabase = await createClient();
  const head = { count: "exact" as const, head: true };
  let verifications = supabase.from("student_verifications").select("id", head).eq("status", "pending");
  let partnerships = supabase
    .from("offer_universities")
    .select("offer_id, offers!inner(deal_type, status)", head)
    .eq("review_status", "pending")
    .eq("offers.deal_type", "campus_partnership")
    .in("offers.status", ["pending_review", "published"]);
  if (schoolId) {
    verifications = verifications.eq("university_id", schoolId);
    partnerships = partnerships.eq("university_id", schoolId);
  }
  const queue: { href: string; label: string; query: PromiseLike<{ count: number | null }> }[] = [];
  if (schoolId) {
    queue.push(
      { href: "/admin/verifications", label: "學生驗證", query: verifications },
      { href: "/admin/partnerships", label: "校級特約優惠", query: partnerships },
      {
        href: "/admin/submissions",
        label: "學生投稿",
        query: supabase
          .from("campus_resource_submissions")
          .select("id", head)
          .eq("status", "pending")
          .eq("university_id", schoolId)
          .eq("info_scope", "campus"),
      },
    );
  } else {
    queue.push(
      { href: "/admin/merchants", label: "商家帳號", query: supabase.from("merchants").select("id", head).eq("status", "pending") },
      {
        href: "/admin/school-admins",
        label: "學校管理員",
        query: supabase.from("school_admin_applications").select("id", head).eq("status", "pending"),
      },
      {
        href: "/admin/offers",
        label: "一般商家優惠",
        query: supabase.from("offers").select("id", head).eq("deal_type", "merchant_deal").eq("status", "pending_review"),
      },
      { href: "/admin/verifications", label: "學生驗證", query: verifications },
      {
        href: "/admin/submissions",
        label: "學生投稿",
        query: supabase.from("campus_resource_submissions").select("id", head).eq("status", "pending").eq("info_scope", "nationwide"),
      },
      {
        href: "/admin/reports",
        label: "問題回報",
        query: (async () => {
          const [campus, offers] = await Promise.all([
            supabase.from("campus_resource_reports").select("id", head).in("status", ["pending", "open", "in_review"]),
            supabase.from("reports").select("id", head).in("status", ["open", "reviewing"]),
          ]);
          return { count: (campus.count ?? 0) + (offers.count ?? 0) };
        })(),
      },
    );
  }
  return Promise.all(
    queue.map(async (item) => {
      const { count } = await item.query;
      return { href: adminHref(item.href, !schoolId), label: item.label, count: count ?? 0 };
    }),
  );
}

export function taipeiDate(value: string | null | undefined) {
  if (!value) return "";
  return new Date(value).toLocaleDateString("sv-SE", { timeZone: "Asia/Taipei" });
}

export function taipeiTime(value: string | null | undefined) {
  if (!value) return "";
  return new Date(value).toLocaleString("sv-SE", { timeZone: "Asia/Taipei" }).slice(0, 16);
}
