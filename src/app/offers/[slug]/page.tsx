import { notFound } from "next/navigation";
import { OfferDetailView } from "@/components/offers/OfferDetailView";
import { fetchOfferBySlug } from "@/lib/data/offers";
import { createClient } from "@/lib/supabase/server";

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
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: saved } = user
    ? await supabase.from("favorites").select("offer_id").eq("user_id", user.id).eq("offer_id", offer.id).maybeSingle()
    : { data: null };
  return <OfferDetailView offer={offer} saved={Boolean(saved)} />;
}
