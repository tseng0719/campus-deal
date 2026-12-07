import { notFound } from "next/navigation";
import { CampusDealDetail } from "@/components/campus-life/CampusDealDetail";
import { fetchPublishedExploreItem } from "@/lib/data/campus-explore";
import { fetchUniversityBySlug } from "@/lib/data/universities";
import { createClient } from "@/lib/supabase/server";

type DealDetailPageProps = {
  params: Promise<{ slug: string; dealSlug: string }>;
};

export async function generateMetadata({ params }: DealDetailPageProps) {
  const { slug, dealSlug } = await params;
  const university = await fetchUniversityBySlug(slug);
  if (!university?.exploreOpen) {
    return { title: "Campus Deals" };
  }
  const item = await fetchPublishedExploreItem({
    universityId: university.id,
    dealSlug,
  });
  return {
    title: item
      ? `${
          item.sourceKind === "official_library" ||
          item.sourceKind === "student_submission"
            ? item.nameZh
            : item.brandNameZh || item.nameZh
        }｜${university.nameZh}`
      : "Campus Deals",
  };
}

export default async function CampusDealDetailPage({
  params,
}: DealDetailPageProps) {
  const { slug, dealSlug } = await params;
  const university = await fetchUniversityBySlug(slug);
  if (!university?.exploreOpen) notFound();

  const item = await fetchPublishedExploreItem({
    universityId: university.id,
    dealSlug,
  });
  if (!item) notFound();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  let canParticipate = false;
  let favorited = false;
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();
    canParticipate = profile?.role === "student";
    if (canParticipate) {
      const { data: favorite } = await supabase
        .from("campus_resource_favorites")
        .select("item_id")
        .eq("user_id", user.id)
        .eq("item_id", item.id)
        .maybeSingle();
      favorited = Boolean(favorite);
    }
  }

  return (
    <CampusDealDetail
      university={university}
      item={item}
      canParticipate={canParticipate}
      favorited={favorited}
    />
  );
}
