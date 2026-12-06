import { notFound } from "next/navigation";
import { OfferDetailView } from "@/components/offers/OfferDetailView";
import { fetchOfferBySlug } from "@/lib/data/offers";

type OfferDetailProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: OfferDetailProps) {
  const { slug } = await params;
  const offer = await fetchOfferBySlug(slug);
  return {
    title: offer?.titleZh ?? "Offer",
  };
}

export default async function OfferDetailPage({ params }: OfferDetailProps) {
  const { slug } = await params;
  const offer = await fetchOfferBySlug(slug);
  if (!offer) notFound();
  return <OfferDetailView offer={offer} />;
}
