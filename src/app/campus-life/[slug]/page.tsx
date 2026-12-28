import Link from "next/link";
import { notFound } from "next/navigation";
import { FjuCampusDeals } from "@/components/campus-life/FjuCampusDeals";
import {
  fetchExploreCategories,
  fetchExploreSubcategories,
  fetchPublishedExploreItems,
} from "@/lib/data/campus-explore";
import { fetchPublishedOffers } from "@/lib/data/offers";
import { fetchUniversityBySlug } from "@/lib/data/universities";
import { getRequestLocale, tx } from "@/lib/i18n/server";
import { presentText } from "@/lib/i18n/to-english";
import { createClient } from "@/lib/supabase/server";
import { ResourceSubmissionForm } from "@/components/campus-life/LibraryStudentActions";
import type { CampusExploreItem } from "@/lib/types";

type CampusHubPageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ category?: string; topic?: string; q?: string }>;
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
    item.subcategoryNameZh,
    item.subcategoryNameEn,
    item.conditionsZh,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return hay.includes(needle);
}

export async function generateMetadata({ params }: CampusHubPageProps) {
  const { slug } = await params;
  const university = await fetchUniversityBySlug(slug);
  const locale = await getRequestLocale();
  return {
    title: university
      ? `${presentText(locale, university.nameZh, university.nameEn)} | ${tx(locale, "校園優惠", "Campus Deals")}`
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
  const locale = await getRequestLocale();

  if (!university.exploreOpen) {
    return (
      <div className="mx-auto max-w-[1080px] px-4 py-20 md:px-6">
        <div className="px-6 py-12 text-center">
        <p className="page-chip bg-brand-butter text-brand-deep">COMING SOON</p>
        <h1 className="mt-3 font-serif text-4xl text-brand-ink">
          {presentText(locale, university.nameZh, university.nameEn)}
        </h1>
        <p className="mt-4 text-lg text-brand-muted">
          {tx(
            locale,
            "此校校園優惠尚未開放。我們不會為了上線而建立虛構優惠或合作關係。",
            "Campus deals for this school are not open yet. We will not invent deals or partnerships just to go live.",
          )}
        </p>
        <Link
          href="/campus-life"
          className="mt-8 inline-flex rounded-full bg-brand-deep px-5 py-3 text-brand-cream"
        >
          {tx(locale, "回到校園優惠", "Back to campus deals")}
        </Link>
        </div>
      </div>
    );
  }

  const [categories, subcategories, allItems, offers] = await Promise.all([
    fetchExploreCategories(),
    fetchExploreSubcategories(filters.category),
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
  if (filters.topic) {
    filtered = filtered.filter((item) => item.subcategorySlug === filters.topic);
  }
  if (filters.q) {
    filtered = filtered.filter((item) => matchesQuery(item, filters.q!));
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  let canSubmit = false;
  let ownSchool = false;
  if (user && filters.category === "learning") {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, university_id")
      .eq("id", user.id)
      .maybeSingle();
    canSubmit = profile?.role === "student";
    ownSchool = Boolean(profile?.university_id && profile.university_id === university.id);
  }

  return (
    <>
      <FjuCampusDeals
        university={university}
        categories={categories}
        subcategories={subcategories}
        allItems={sorted}
        items={filtered}
        offers={offers}
        filters={filters}
      />
      {canSubmit ? (
        <div className="journal-page">
          <div className="mx-auto max-w-[720px] px-4 pb-16 md:px-8">
            <ResourceSubmissionForm ownSchool={ownSchool} />
          </div>
        </div>
      ) : null}
    </>
  );
}
