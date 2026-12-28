import Link from "next/link";
import { notFound } from "next/navigation";
import { ReviewForm } from "@/components/admin/ReviewForm";
import { ContentPhoto } from "@/components/ui/ContentPhoto";
import { requireAdminPage } from "@/lib/admin-scope";
import { loadPhoto } from "@/lib/content-photos";
import { getRequestLocale, tx } from "@/lib/i18n/server";
import { presentText } from "@/lib/i18n/to-english";
import { offerStatusLabel } from "@/lib/offers/deal-type";
import { createClient } from "@/lib/supabase/server";

const submissionStatusLabel = {
  pending: { zh: "待審核", en: "Pending" },
  approved: { zh: "已通過", en: "Approved" },
  revision_required: { zh: "待補充", en: "Needs revision" },
  rejected: { zh: "已拒絕", en: "Rejected" },
} as const;

function submissionLabel(status: string, en: boolean) {
  const pair = submissionStatusLabel[status as keyof typeof submissionStatusLabel];
  return pair ? pair[en ? "en" : "zh"] : status;
}

export default async function AdminSubmissionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const locale = await getRequestLocale();
  const en = locale === "en";
  const supabase = await createClient();
  const [{ data: row }, scope] = await Promise.all([
    supabase.from("campus_resource_submissions").select("*").eq("id", id).maybeSingle(),
    requireAdminPage("/admin/submissions"),
  ]);
  if (!row) notFound();
  if (
    scope.universityId &&
    (row.info_scope !== "campus" || row.university_id !== scope.universityId)
  ) {
    notFound();
  }
  const canReview =
    scope.role === "university_admin"
      ? row.info_scope === "campus" && row.university_id === scope.universityId
      : row.info_scope === "nationwide";
  const listHref = scope.role === "super_admin" ? "/super-admin/submissions" : "/admin/submissions";
  const [{ data: author }, { data: reviews }, { data: school }] = await Promise.all([
    supabase.from("profiles").select("display_name").eq("id", row.submitter_id).maybeSingle(),
    supabase.from("submission_reviews").select("id, decision, note, created_at").eq("submission_id", id).order("created_at"),
    row.university_id
      ? supabase.from("universities").select("name_zh, name_en").eq("id", row.university_id).maybeSingle()
      : Promise.resolve({ data: null }),
  ]);
  const needle = row.name_zh.replace(/[%_]/g, "").slice(0, 18);
  let itemQuery = supabase.from("campus_explore_items").select("id, name_zh, name_en, status").ilike("name_zh", `%${needle}%`).limit(5);
  if (scope.universityId) itemQuery = itemQuery.eq("university_id", scope.universityId);
  else if (row.university_id) itemQuery = itemQuery.eq("university_id", row.university_id);
  const [{ data: similarItems }, { data: similarOffers }] = await Promise.all([
    needle && row.info_scope === "campus" ? itemQuery : Promise.resolve({ data: [] }),
    needle && row.info_scope === "nationwide"
      ? supabase.from("offers").select("id, title, status").eq("source_type", "admin_curated").ilike("title", `%${needle}%`).limit(5)
      : Promise.resolve({ data: [] }),
  ]);
  const photoUrl = await loadPhoto("submission", row.id);
  const editHref = row.published_offer_id
    ? `/super-admin/curated-offers?edit=${row.published_offer_id}`
    : row.published_item_id
      ? `${scope.role === "super_admin" ? "/super-admin" : "/admin"}/campus-explore?edit=${row.published_item_id}`
      : "";
  let proofUrl = "";
  if (row.proof_path) {
    const signed = await supabase.storage.from("submission-proofs").createSignedUrl(row.proof_path, 3600);
    proofUrl = signed.data?.signedUrl ?? "";
  }
  const title = presentText(locale, row.name_zh, row.name_en);

  return (
    <div className="max-w-3xl">
      <Link href={listHref} className="text-sm text-brand-teal">{tx(locale, "← 回到列表", "← Back to list")}</Link>
      <h1 className="mt-3 font-serif text-3xl text-brand-deep">{title}</h1>
      <p className="mt-2 text-sm text-brand-deep/60">
        {presentText(locale, author?.display_name) || tx(locale, "學生", "Student")} · {presentText(locale, school?.name_zh, school?.name_en) || (row.info_scope === "nationwide" ? tx(locale, "全台", "Nationwide") : tx(locale, "未填學校", "School not listed"))} · {submissionLabel(row.status, en)}
      </p>
      {scope.role === "super_admin" && row.info_scope === "campus" ? (
        <p className="mt-4 text-sm text-brand-deep/70">{tx(locale, "這則校級投稿由該校管理員審核。", "This campus submission is reviewed by that school's admin.")}</p>
      ) : null}
      <ContentPhoto src={photoUrl} alt={title} className="mt-6 aspect-[16/9] w-full max-w-md" sizes="448px" />
      {editHref && (row.published_offer_id ? scope.role === "super_admin" : true) ? (
        <Link href={editHref} className="mt-4 inline-block text-sm text-brand-teal underline underline-offset-4">
          {tx(locale, "編輯已公開的內容與照片", "Edit the published content and photo")}
        </Link>
      ) : null}
      <dl className="mt-6 space-y-2 text-sm">
        <div><dt className="text-brand-deep/45">{tx(locale, "提供單位", "Provider")}</dt><dd>{presentText(locale, row.provider_name)}</dd></div>
        <div><dt className="text-brand-deep/45">{tx(locale, "內容", "Details")}</dt><dd>{presentText(locale, row.summary_zh, row.summary_en)}</dd></div>
        <div><dt className="text-brand-deep/45">{tx(locale, "適用對象", "Eligibility")}</dt><dd>{presentText(locale, row.eligibility_zh, row.eligibility_en)}</dd></div>
        <div><dt className="text-brand-deep/45">{tx(locale, "使用條件", "Conditions")}</dt><dd>{presentText(locale, row.conditions_zh, row.conditions_en)}</dd></div>
        <div><dt className="text-brand-deep/45">{tx(locale, "使用方式", "How to use")}</dt><dd>{presentText(locale, row.how_to_use_zh, row.how_to_use_en)}</dd></div>
        <div><dt className="text-brand-deep/45">{tx(locale, "期間", "Period")}</dt><dd>{row.starts_on || "—"} ～ {row.open_ended ? tx(locale, "無固定期限", "No fixed end date") : row.ends_on || "—"}</dd></div>
        <div>
          <dt className="text-brand-deep/45">{tx(locale, "官方來源", "Official source")}</dt>
          <dd>{row.source_url ? <a className="text-brand-teal" href={row.source_url}>{row.source_url}</a> : tx(locale, "未提供網址", "No URL provided")}</dd>
        </div>
        <div><dt className="text-brand-deep/45">{tx(locale, "時間", "Dates")}</dt><dd>{tx(locale, "投稿", "Submitted")} {row.created_at?.slice(0, 16)?.replace("T", " ")} · {tx(locale, "更新", "Updated")} {row.updated_at?.slice(0, 16)?.replace("T", " ")}</dd></div>
      </dl>
      {proofUrl ? <a className="mt-4 inline-block text-sm text-brand-teal" href={proofUrl}>{tx(locale, "查看證明圖片", "View proof image")}</a> : null}
      <h2 className="mt-8 font-serif text-2xl">{tx(locale, "可能重複", "Possible duplicates")}</h2>
      <ul className="mt-2 text-sm">
        {(similarItems ?? []).map((item) => (
          <li key={item.id}>{tx(locale, "校園：", "Campus: ")}{presentText(locale, item.name_zh, item.name_en)}{en ? ` (${offerStatusLabel(item.status, en)})` : `（${offerStatusLabel(item.status, en)}）`}</li>
        ))}
        {(similarOffers ?? []).map((item) => (
          <li key={item.id}>{tx(locale, "全台：", "Nationwide: ")}{presentText(locale, item.title)}{en ? ` (${offerStatusLabel(item.status, en)})` : `（${offerStatusLabel(item.status, en)}）`}</li>
        ))}
        {!similarItems?.length && !similarOffers?.length ? <li>{tx(locale, "沒有名稱相近的已存在資料。", "No similar existing records.")}</li> : null}
      </ul>
      <h2 className="mt-8 font-serif text-2xl">{tx(locale, "審核紀錄", "Review history")}</h2>
      <ul className="mt-2 text-sm">
        {(reviews ?? []).map((review) => (
          <li key={review.id}>{review.created_at?.slice(0, 16)?.replace("T", " ")} · {submissionLabel(review.decision, en)} · {presentText(locale, review.note)}</li>
        ))}
        {!reviews?.length ? <li>{tx(locale, "尚無審核紀錄。", "No review history yet.")}</li> : null}
      </ul>
      {canReview ? <ReviewForm id={row.id} /> : null}
    </div>
  );
}
