import { ShareIntro, SubmissionEditor } from "@/components/student/SubmissionEditor";
import { createClient } from "@/lib/supabase/server";

export default async function ShareBenefitPage({
  searchParams,
}: {
  searchParams: Promise<{ scope?: string }>;
}) {
  const query = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const [{ data: offerCategories }, { data: campusCategories }, { data: profile }] = await Promise.all([
    supabase.from("categories").select("id, name_zh, name_en").order("sort_order"),
    supabase.from("campus_explore_categories").select("id, name_zh, name_en").order("sort_order"),
    user
      ? supabase.from("profiles").select("university_id").eq("id", user.id).maybeSingle()
      : Promise.resolve({ data: null }),
  ]);
  const { data: school } = profile?.university_id
    ? await supabase
        .from("universities")
        .select("id, name_zh, name_en")
        .eq("id", profile.university_id)
        .maybeSingle()
    : { data: null };
  const map = (rows: { id: string; name_zh: string; name_en: string }[] | null) =>
    (rows ?? []).map((row) => ({ id: row.id, nameZh: row.name_zh, nameEn: row.name_en }));
  const ownSchool = school ? { id: school.id, nameZh: school.name_zh, nameEn: school.name_en } : null;

  return (
    <div>
      <ShareIntro />
      <SubmissionEditor
        draft={{
          infoScope: query.scope === "campus" && ownSchool ? "campus" : "nationwide",
          universityId: ownSchool?.id ?? "",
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
        ownSchool={ownSchool}
        offerCategories={map(offerCategories)}
        campusCategories={map(campusCategories)}
      />
    </div>
  );
}
