import Link from "next/link";
import { notFound } from "next/navigation";
import { FjuCampusDeals } from "@/components/campus-life/FjuCampusDeals";
import {
  fetchExploreAreas,
  fetchPublishedExploreItems,
} from "@/lib/data/campus-explore";
import { fetchPublishedOffers } from "@/lib/data/offers";
import { fetchUniversityBySlug } from "@/lib/data/universities";
import type { CampusExploreItem } from "@/lib/types";

type CampusHubPageProps = {
  params: Promise<{ slug: string }>;
};

const PRIORITY = ["fju-freedge", "fju-super-easycard"];

function sortItems(items: CampusExploreItem[]) {
  return [...items].sort((a, b) => {
    const ai = PRIORITY.indexOf(a.slug);
    const bi = PRIORITY.indexOf(b.slug);
    if (ai === -1 && bi === -1) return 0;
    if (ai === -1) return 1;
    if (bi === -1) return -1;
    return ai - bi;
  });
}

export async function generateMetadata({ params }: CampusHubPageProps) {
  const { slug } = await params;
  const university = await fetchUniversityBySlug(slug);
  return {
    title: university
      ? `${university.nameZh}｜校園優惠`
      : "Campus Deals",
  };
}

export default async function CampusHubPage({ params }: CampusHubPageProps) {
  const { slug } = await params;
  const university = await fetchUniversityBySlug(slug);
  if (!university) notFound();

  if (!university.exploreOpen) {
    return (
      <div className="mx-auto max-w-[1100px] px-4 py-20 text-center md:px-6">
        <p className="eyebrow text-brand-teal">COMING SOON</p>
        <h1 className="mt-3 font-serif text-4xl text-brand-ink">
          {university.nameZh}
        </h1>
        <p className="mt-4 text-lg text-brand-muted">
          此校校園優惠尚未開放。我們不會為了上線而建立虛構優惠或合作關係。
        </p>
        <Link
          href="/campus-life"
          className="mt-8 inline-flex bg-brand-deep px-5 py-3 text-brand-cream"
        >
          回到校園優惠
        </Link>
      </div>
    );
  }

  const [areas, allItems, offers] = await Promise.all([
    fetchExploreAreas(university.id),
    fetchPublishedExploreItems({ universityId: university.id }),
    fetchPublishedOffers({ university: university.id, source: "admin_curated" }),
  ]);

  return (
    <FjuCampusDeals
      university={university}
      areas={areas}
      items={sortItems(allItems)}
      offers={offers}
    />
  );
}
