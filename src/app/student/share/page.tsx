import { ShareIntro, SubmissionEditor } from "@/components/student/SubmissionEditor";
import { DUAL_TAIPEI_REGIONS } from "@/lib/data/universities";
import { createClient } from "@/lib/supabase/server";

export default async function ShareBenefitPage({
  searchParams,
}: {
  searchParams: Promise<{ scope?: string; university?: string }>;
}) {
  const query = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const [{ data: schools }, { data: offerCategories }, { data: campusCategories }, { data: profile }] = await Promise.all([
    supabase
      .from("universities")
      .select("id, name_zh, name_en")
      .eq("is_active", true)
      .in("region", [...DUAL_TAIPEI_REGIONS])
      .order("name_zh"),
    supabase.from("categories").select("id, name_zh, name_en").order("sort_order"),
    supabase.from("campus_explore_categories").select("id, name_zh, name_en").order("sort_order"),
    user
      ? supabase.from("profiles").select("university_id").eq("id", user.id).maybeSingle()
      : Promise.resolve({ data: null }),
  ]);
  const map = (rows: { id: string; name_zh: string; name_en: string }[] | null) =>
    (rows ?? []).map((row) => ({ id: row.id, nameZh: row.name_zh, nameEn: row.name_en }));

  return (
    <div>
      <ShareIntro />
      <SubmissionEditor
        draft={{
          infoScope: query.scope === "campus" ? "campus" : "nationwide",
          universityId: query.university || profile?.university_id || "",
          offerCategoryId: "",
          campusCategoryId: "",
          nameZh: "",
          providerName: "",
          summaryZh: "",
          eligibilityZh: "",
          conditionsZh: "",
          howToUseZh: "",
          sourceUrl: "",
          startsOn: "",
          endsOn: "",
          openEnded: false,
          extraNote: "",
          proofPath: "",
        }}
        schools={map(schools)}
        offerCategories={map(offerCategories)}
        campusCategories={map(campusCategories)}
      />
    </div>
  );
}
