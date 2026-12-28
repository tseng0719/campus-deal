import { OffersExplorer } from "@/components/offers/OffersExplorer";
import { loadPhotosOf } from "@/lib/content-photos";
import { fetchPublishedOffers } from "@/lib/data/offers";
import {
  fetchUniversities,
  fetchUniversityRegions,
} from "@/lib/data/universities";
import { getRequestLocale, tx } from "@/lib/i18n/server";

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

export async function generateMetadata() {
  const locale = await getRequestLocale();
  return { title: tx(locale, "探索優惠", "Explore Deals") };
}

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
