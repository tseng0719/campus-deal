import { OffersExplorer } from "@/components/offers/OffersExplorer";
import { loadPhotosOf } from "@/lib/content-photos";
import { fetchPublishedOffers } from "@/lib/data/offers";
import {
  fetchUniversities,
  fetchUniversityRegions,
} from "@/lib/data/universities";

type OffersPageProps = {
  searchParams: Promise<{
    category?: string;
    q?: string;
    university?: string;
    source?: string;
    redemption?: string;
    region?: string;
    channel?: string;
  }>;
};

export const metadata = {
  title: "Explore Deals / 探索優惠",
};

export default async function OffersPage({ searchParams }: OffersPageProps) {
  const params = await searchParams;
  const [list, universities, regions, categoryPhotos] = await Promise.all([
    fetchPublishedOffers({
      category: params.category,
      source: params.source,
      redemption: params.redemption,
      q: params.q,
      university: params.university,
      region: params.region,
      channel: params.channel,
    }),
    fetchUniversities(),
    fetchUniversityRegions(),
    loadPhotosOf("category"),
  ]);

  return (
    <OffersExplorer
      offers={list}
      universities={universities}
      regions={regions}
      params={params}
      categoryPhotos={categoryPhotos}
    />
  );
}
