import Link from "next/link";
import { notFound } from "next/navigation";
import { ReviewForm } from "@/components/admin/ReviewForm";
import { ContentPhoto } from "@/components/ui/ContentPhoto";
import { requireAdminPage } from "@/lib/admin-scope";
import { loadPhoto } from "@/lib/content-photos";
import { createClient } from "@/lib/supabase/server";

export default async function AdminSubmissionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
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
      ? supabase.from("universities").select("name_zh").eq("id", row.university_id).maybeSingle()
      : Promise.resolve({ data: null }),
  ]);
  const needle = row.name_zh.replace(/[%_]/g, "").slice(0, 18);
  let itemQuery = supabase.from("campus_explore_items").select("id, name_zh, status").ilike("name_zh", `%${needle}%`).limit(5);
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

  return (
    <div className="max-w-3xl">
      <Link href={listHref} className="text-sm text-brand-teal">← 回到列表</Link>
      <h1 className="mt-3 font-serif text-3xl text-brand-deep">{row.name_zh}</h1>
      <p className="mt-2 text-sm text-brand-deep/60">
        {author?.display_name || "學生"} · {school?.name_zh || (row.info_scope === "nationwide" ? "全台" : "未填學校")} · {row.status}
      </p>
      {scope.role === "super_admin" && row.info_scope === "campus" ? (
        <p className="mt-4 text-sm text-brand-deep/70">這則校級投稿由該校管理員審核。</p>
      ) : null}
      <ContentPhoto src={photoUrl} alt={row.name_zh} className="mt-6 aspect-[16/9] w-full max-w-md" sizes="448px" />
      {editHref && (row.published_offer_id ? scope.role === "super_admin" : true) ? (
        <Link href={editHref} className="mt-4 inline-block text-sm text-brand-teal underline underline-offset-4">
          編輯已公開的內容與照片
        </Link>
      ) : null}
      <dl className="mt-6 space-y-2 text-sm">
        <div><dt className="text-brand-deep/45">提供單位</dt><dd>{row.provider_name}</dd></div>
        <div><dt className="text-brand-deep/45">內容</dt><dd>{row.summary_zh}</dd></div>
        <div><dt className="text-brand-deep/45">適用對象</dt><dd>{row.eligibility_zh}</dd></div>
        <div><dt className="text-brand-deep/45">使用條件</dt><dd>{row.conditions_zh}</dd></div>
        <div><dt className="text-brand-deep/45">使用方式</dt><dd>{row.how_to_use_zh}</dd></div>
        <div><dt className="text-brand-deep/45">期間</dt><dd>{row.starts_on || "—"} ～ {row.open_ended ? "無固定期限" : row.ends_on || "—"}</dd></div>
        <div>
          <dt className="text-brand-deep/45">官方來源</dt>
          <dd>{row.source_url ? <a className="text-brand-teal" href={row.source_url}>{row.source_url}</a> : "未提供網址"}</dd>
        </div>
        <div><dt className="text-brand-deep/45">時間</dt><dd>投稿 {row.created_at?.slice(0, 16)?.replace("T", " ")} · 更新 {row.updated_at?.slice(0, 16)?.replace("T", " ")}</dd></div>
      </dl>
      {proofUrl ? <a className="mt-4 inline-block text-sm text-brand-teal" href={proofUrl}>查看證明圖片</a> : null}
      <h2 className="mt-8 font-serif text-2xl">可能重複</h2>
      <ul className="mt-2 text-sm">
        {(similarItems ?? []).map((item) => (
          <li key={item.id}>校園：{item.name_zh}（{item.status}）</li>
        ))}
        {(similarOffers ?? []).map((item) => (
          <li key={item.id}>全台：{item.title}（{item.status}）</li>
        ))}
        {!similarItems?.length && !similarOffers?.length ? <li>沒有名稱相近的已存在資料。</li> : null}
      </ul>
      <h2 className="mt-8 font-serif text-2xl">審核紀錄</h2>
      <ul className="mt-2 text-sm">
        {(reviews ?? []).map((review) => (
          <li key={review.id}>{review.created_at?.slice(0, 16)?.replace("T", " ")} · {review.decision} · {review.note}</li>
        ))}
        {!reviews?.length ? <li>尚無審核紀錄。</li> : null}
      </ul>
      {canReview ? <ReviewForm id={row.id} /> : null}
    </div>
  );
}
