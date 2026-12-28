import { CampusLifeIndex } from "@/components/campus-life/CampusLifeIndex";
import { searchPublishedExploreItems } from "@/lib/data/campus-explore";
import { fetchCampusMapUniversities } from "@/lib/data/universities";
import { getRequestLocale, tx } from "@/lib/i18n/server";

export async function generateMetadata() {
  const locale = await getRequestLocale();
  return { title: tx(locale, "校園優惠", "Campus Deals") };
}

type CampusLifeIndexPageProps = {
  searchParams: Promise<{ q?: string }>;
};

export default async function CampusLifeIndexPage({
  searchParams,
}: CampusLifeIndexPageProps) {
  const { q } = await searchParams;
  const query = (q ?? "").trim().slice(0, 60);
  const [universities, hits] = await Promise.all([
    fetchCampusMapUniversities(),
    query ? searchPublishedExploreItems(query) : Promise.resolve([]),
  ]);
  return (
    <CampusLifeIndex universities={universities} query={query} hits={hits} />
  );
}
