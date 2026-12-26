import { CampusLifeIndex } from "@/components/campus-life/CampusLifeIndex";
import { searchPublishedExploreItems } from "@/lib/data/campus-explore";
import { fetchCampusMapUniversities } from "@/lib/data/universities";

export const metadata = {
  title: "Campus Deals / 校園優惠",
};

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
