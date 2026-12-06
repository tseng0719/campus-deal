import { CategoryNav } from "@/components/home/CategoryNav";
import { Hero } from "@/components/home/Hero";
import {
  CampusLifePreview,
  ExpiringOffers,
  FeaturedMerchants,
  HowToUse,
  MerchantInvite,
  NewestOffers,
  PopularOffers,
} from "@/components/home/HomeSections";
import { fetchPublishedOffers } from "@/lib/data/offers";

export default async function HomePage() {
  const offers = await fetchPublishedOffers();
  const curated = offers.filter((o) => o.sourceType === "admin_curated");
  const merchant = offers.filter((o) => o.sourceType === "merchant");
  const featuredMix = [
    ...curated.filter((o) => o.featuredLayout === "featured").slice(0, 2),
    ...merchant.slice(0, 2),
  ].slice(0, 3);
  const newest = [...curated, ...merchant].slice(0, 4);
  const expiring = merchant.filter((o) => o.isExpiringSoon).slice(0, 3);

  return (
    <>
      <Hero />
      <CategoryNav />
      <PopularOffers offers={featuredMix.length ? featuredMix : offers.slice(0, 3)} />
      <NewestOffers offers={newest} />
      <ExpiringOffers offers={expiring} />
      <CampusLifePreview />
      <FeaturedMerchants />
      <HowToUse />
      <MerchantInvite />
    </>
  );
}
