import { notFound } from "next/navigation";
import { CampusDealDetail } from "@/components/campus-life/CampusDealDetail";
import { fetchPublishedExploreItem } from "@/lib/data/campus-explore";
import { fetchUniversityBySlug } from "@/lib/data/universities";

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
      ? `${item.brandNameZh || item.nameZh}｜${university.nameZh}`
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

  return <CampusDealDetail university={university} item={item} />;
}
