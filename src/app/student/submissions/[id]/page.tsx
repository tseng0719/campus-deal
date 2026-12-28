import { notFound } from "next/navigation";
import { SubmissionEditor } from "@/components/student/SubmissionEditor";
import { SubmissionActions } from "@/components/student/SubmissionActions";
import { loadPhoto } from "@/lib/content-photos";
import { DUAL_TAIPEI_REGIONS } from "@/lib/data/universities";
import { formatStudentTime } from "@/lib/student-format";
import { createClient } from "@/lib/supabase/server";

export default async function SubmissionDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ sent?: string }>;
}) {
  const [{ id }, { sent }] = await Promise.all([params, searchParams]);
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

  let publicHref = "";
  if (row.status === "approved" && row.published_offer_id) {
    const { data: offer } = await supabase
      .from("offers")
      .select("slug, status")
      .eq("id", row.published_offer_id)
      .maybeSingle();
    if (offer?.slug && offer.status === "published") publicHref = `/offers/${offer.slug}`;
  } else if (row.status === "approved" && row.published_item_id) {
    const { data: item } = await supabase
      .from("campus_explore_items")
      .select("slug, status, universities(slug)")
      .eq("id", row.published_item_id)
      .maybeSingle();
    const school = Array.isArray(item?.universities) ? item.universities[0] : item?.universities;
    if (item?.slug && item.status === "published" && school?.slug) {
      publicHref = `/campus-life/${school.slug}/${item.slug}`;
    }
  }

  const [{ data: profile }, { data: schools }, { data: offerCategories }, { data: campusCategories }] = await Promise.all([
    user
      ? supabase.from("profiles").select("university_id").eq("id", user.id).maybeSingle()
      : Promise.resolve({ data: null }),
    supabase
      .from("universities")
      .select("id, name_zh, name_en")
      .eq("is_active", true)
      .in("region", [...DUAL_TAIPEI_REGIONS])
      .order("name_zh"),
    supabase.from("categories").select("id, name_zh, name_en").order("sort_order"),
    supabase.from("campus_explore_categories").select("id, name_zh, name_en").order("sort_order"),
  ]);
  const ownSchoolRow = schools?.find((item) => item.id === profile?.university_id);
  const ownSchool = ownSchoolRow
    ? { id: ownSchoolRow.id, nameZh: ownSchoolRow.name_zh, nameEn: ownSchoolRow.name_en }
    : null;
  const map = (items: { id: string; name_zh: string; name_en: string }[] | null) =>
    (items ?? []).map((item) => ({ id: item.id, nameZh: item.name_zh, nameEn: item.name_en }));
  const photoUrl = await loadPhoto("submission", row.id);
  const editable = ["draft", "pending", "revision_required", "rejected"].includes(row.status);
  const campus = row.info_scope !== "nationwide";
  const school = schools?.find((item) => item.id === row.university_id);
  const category = campus
    ? campusCategories?.find((item) => item.id === row.campus_category_id)
    : offerCategories?.find((item) => item.id === row.offer_category_id);

  return (
    <div className="max-w-2xl">
      <SubmissionActions
        id={row.id}
        title={row.name_zh}
        titleEn={row.name_en ?? ""}
        status={row.status}
        note={row.review_note ?? ""}
        proofUrl={proofUrl}
        photoUrl={editable ? "" : photoUrl}
        publicHref={publicHref}
        justSent={sent === "1" && row.status === "pending"}
        campus={campus}
        canUpdate={Boolean(row.published_offer_id || row.published_item_id)}
        summary={
          editable
            ? null
            : {
                scope: campus ? "campus" : "nationwide",
                schoolZh: school?.name_zh ?? "",
                schoolEn: school?.name_en ?? "",
                categoryZh: category?.name_zh ?? "",
                categoryEn: category?.name_en ?? "",
                provider: row.provider_name ?? "",
                summary: row.summary_zh ?? "",
                eligibility: row.eligibility_zh ?? "",
                conditions: row.conditions_zh ?? "",
                howTo: row.how_to_use_zh ?? "",
                sourceUrl: row.source_url ?? "",
                startsOn: row.starts_on ?? "",
                endsOn: row.ends_on ?? "",
                openEnded: Boolean(row.open_ended),
                extra: row.extra_note ?? "",
              }
        }
        reviews={(reviews ?? []).map((review) => ({
          id: review.id,
          decision: review.decision,
          note: review.note,
          createdAt: formatStudentTime(review.created_at),
        }))}
      />
      {editable ? (
        <SubmissionEditor
          draft={{
            id: row.id,
            infoScope: campus ? "campus" : "nationwide",
            universityId: ownSchool?.id ?? row.university_id ?? "",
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
            photoUrl,
          }}
          ownSchool={ownSchool}
          offerCategories={map(offerCategories)}
          campusCategories={map(campusCategories)}
        />
      ) : null}
    </div>
  );
}
