import { OffersExplorer } from "@/components/offers/OffersExplorer";
import { fetchPublishedOffers } from "@/lib/data/offers";

type OffersPageProps = {
  searchParams: Promise<{
    category?: string;
    q?: string;
    university?: string;
    source?: string;
    redemption?: string;
  }>;
};

export const metadata = {
  title: "Explore Deals / 探索優惠",
};

export default async function OffersPage({ searchParams }: OffersPageProps) {
  const params = await searchParams;
  const list = await fetchPublishedOffers({
    category: params.category,
    source: params.source,
    redemption: params.redemption,
    q: params.q,
  });

  return <OffersExplorer offers={list} params={params} />;
}
