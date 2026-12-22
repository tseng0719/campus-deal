import Link from "next/link";
import { notFound } from "next/navigation";
import { SubmissionEditor } from "@/components/student/SubmissionEditor";
import { SubmissionActions } from "@/components/student/SubmissionActions";
import { DUAL_TAIPEI_REGIONS } from "@/lib/data/universities";
import { createClient } from "@/lib/supabase/server";

export default async function SubmissionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: row } = await supabase
    .from("campus_resource_submissions")
    .select("*")
    .eq("id", id)
    .eq("submitter_id", user?.id ?? "")
    .maybeSingle();
  if (!row) notFound();

  const { data: reviews } = await supabase
    .from("submission_reviews")
    .select("id, decision, note, created_at")
    .eq("submission_id", id)
    .order("created_at", { ascending: false });

  let proofUrl = "";
  if (row.proof_path) {
    const signed = await supabase.storage.from("submission-proofs").createSignedUrl(row.proof_path, 3600);
    proofUrl = signed.data?.signedUrl ?? "";
  }

  const [{ data: schools }, { data: offerCategories }, { data: campusCategories }] = await Promise.all([
    supabase
      .from("universities")
      .select("id, name_zh, name_en")
      .eq("is_active", true)
      .in("region", [...DUAL_TAIPEI_REGIONS])
      .order("name_zh"),
    supabase.from("categories").select("id, name_zh, name_en").order("sort_order"),
    supabase.from("campus_explore_categories").select("id, name_zh, name_en").order("sort_order"),
  ]);
  const map = (items: { id: string; name_zh: string; name_en: string }[] | null) =>
    (items ?? []).map((item) => ({ id: item.id, nameZh: item.name_zh, nameEn: item.name_en }));
  const editable = ["draft", "pending", "revision_required", "rejected"].includes(row.status);

  return (
    <div className="max-w-2xl">
      <Link href="/student/submissions" className="text-sm text-brand-teal">
        ←
      </Link>
      <SubmissionActions
        id={row.id}
        status={row.status}
        note={row.review_note ?? ""}
        proofUrl={proofUrl}
        canUpdate={Boolean(row.published_offer_id || row.published_item_id)}
        reviews={(reviews ?? []).map((review) => ({
          id: review.id,
          decision: review.decision,
          note: review.note,
          createdAt: review.created_at?.slice(0, 16)?.replace("T", " ") ?? "",
        }))}
      />
      {editable ? (
        <SubmissionEditor
          draft={{
            id: row.id,
            infoScope: row.info_scope === "nationwide" ? "nationwide" : "campus",
            universityId: row.university_id ?? "",
            offerCategoryId: row.offer_category_id ?? "",
            campusCategoryId: row.campus_category_id ?? "",
            nameZh: row.name_zh,
            providerName: row.provider_name ?? "",
            summaryZh: row.summary_zh ?? "",
            eligibilityZh: row.eligibility_zh ?? "",
            conditionsZh: row.conditions_zh ?? "",
            howToUseZh: row.how_to_use_zh ?? "",
            sourceUrl: row.source_url ?? "",
            startsOn: row.starts_on ?? "",
            endsOn: row.ends_on ?? "",
            openEnded: Boolean(row.open_ended),
            extraNote: row.extra_note ?? "",
            proofPath: row.proof_path ?? "",
          }}
          schools={map(schools)}
          offerCategories={map(offerCategories)}
          campusCategories={map(campusCategories)}
        />
      ) : null}
    </div>
  );
}
