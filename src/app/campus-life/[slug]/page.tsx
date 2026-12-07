import Link from "next/link";
import { notFound } from "next/navigation";
import { FjuCampusDeals } from "@/components/campus-life/FjuCampusDeals";
import {
  fetchExploreCategories,
  fetchPublishedExploreItems,
} from "@/lib/data/campus-explore";
import { fetchPublishedOffers } from "@/lib/data/offers";
import { fetchUniversityBySlug } from "@/lib/data/universities";
import type { CampusExploreItem } from "@/lib/types";

type CampusHubPageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ category?: string; q?: string }>;
};

const PRIORITY = [
  "fju-freedge",
  "fju-fitness-center",
  "fju-swimming-pool",
  "fju-office365",
  "fju-campus-software",
  "fju-clinic",
  "fju-english-reward",
  "fju-super-easycard",
];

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

function matchesQuery(item: CampusExploreItem, q: string) {
  const needle = q.trim().toLowerCase();
  if (!needle) return true;
  const hay = [
    item.nameZh,
    item.nameEn,
    item.brandNameZh,
    item.summaryZh,
    item.descriptionZh,
    item.discountLabel,
    item.searchText,
    item.categoryNameZh,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return hay.includes(needle);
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

export default async function CampusHubPage({
  params,
  searchParams,
}: CampusHubPageProps) {
  const { slug } = await params;
  const filters = await searchParams;
  const university = await fetchUniversityBySlug(slug);
  if (!university) notFound();

  if (!university.exploreOpen) {
    return (
      <div className="mx-auto max-w-[1080px] px-4 py-20 text-center md:px-6">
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

  const [categories, allItems, offers] = await Promise.all([
    fetchExploreCategories(),
    fetchPublishedExploreItems({ universityId: university.id }),
    fetchPublishedOffers({
      university: university.id,
      source: "admin_curated",
      category: filters.category,
    }),
  ]);

  const sorted = sortItems(allItems);
  let filtered = sorted;
  if (filters.category) {
    filtered = filtered.filter((item) => item.categorySlug === filters.category);
  }
  if (filters.q) {
    filtered = filtered.filter((item) => matchesQuery(item, filters.q!));
  }

  return (
    <FjuCampusDeals
      university={university}
      categories={categories}
      allItems={sorted}
      items={filtered}
      offers={offers}
      filters={filters}
    />
  );
}
