import Link from "next/link";
import { notFound } from "next/navigation";
import { MerchantDetailView } from "@/components/merchants/MerchantDetailView";
import {
  getMerchantBySlug,
  getMerchantOffers,
} from "@/data/mock";

type MerchantDetailProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: MerchantDetailProps) {
  const { slug } = await params;
  const merchant = getMerchantBySlug(slug);
  return { title: merchant?.nameZh ?? "Merchant" };
}

export default async function MerchantDetailPage({
  params,
}: MerchantDetailProps) {
  const { slug } = await params;
  const merchant = getMerchantBySlug(slug);
  if (!merchant) notFound();
  const merchantOffers = getMerchantOffers(merchant.id);

  return <MerchantDetailView merchant={merchant} offers={merchantOffers} />;
}
