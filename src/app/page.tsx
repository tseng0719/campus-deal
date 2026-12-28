import { CategoryNav } from "@/components/home/CategoryNav";
import { Hero } from "@/components/home/Hero";
import {
  CampusLifePreview,
  FeaturedMerchants,
  HowToUse,
  MerchantInvite,
  NewestOffers,
  PopularOffers,
} from "@/components/home/HomeSections";
import { loadPhotosOf } from "@/lib/content-photos";
import { fetchApprovedMerchants } from "@/lib/data/merchants";
import { fetchPublishedOffers } from "@/lib/data/offers";
import { fetchUniversities } from "@/lib/data/universities";

export default async function HomePage() {
  const [offers, merchants, universities, categoryPhotos] = await Promise.all([
    fetchPublishedOffers(),
    fetchApprovedMerchants(),
    fetchUniversities(),
    loadPhotosOf("category"),
  ]);

  const curated = offers.filter((o) => o.sourceType === "admin_curated");
  const featured = (
    curated.filter((o) => o.isPopular || o.featuredLayout === "featured")
      .length
      ? curated.filter((o) => o.isPopular || o.featuredLayout === "featured")
      : curated
  ).slice(0, 3);
  const newest = curated.slice(0, 4);
  const hubUniversities = [
    ...universities.filter((u) => u.exploreOpen),
    ...universities.filter((u) =>
      ["ntu", "nccu", "tku"].includes(u.slug ?? ""),
    ),
    ...universities,
  ]
    .filter(
      (u, index, arr) => arr.findIndex((item) => item.id === u.id) === index,
    )
    .slice(0, 4);

  return (
    <>
      <Hero />
      <CategoryNav photos={categoryPhotos} />
      <PopularOffers offers={featured} />
      <CampusLifePreview universities={hubUniversities} />
      <NewestOffers offers={newest} />
      <FeaturedMerchants merchants={merchants} />
      <HowToUse />
      <MerchantInvite />
    </>
  );
}
