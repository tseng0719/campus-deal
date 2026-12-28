import { notFound } from "next/navigation";
import { MerchantDetailView } from "@/components/merchants/MerchantDetailView";
import { fetchMerchantBySlug } from "@/lib/data/merchants";
import { fetchPublishedOffers } from "@/lib/data/offers";
import { getRequestLocale } from "@/lib/i18n/server";
import { presentText } from "@/lib/i18n/to-english";

type MerchantPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: MerchantPageProps) {
  const { slug } = await params;
  const merchant = await fetchMerchantBySlug(slug);
  const locale = await getRequestLocale();
  return { title: merchant ? presentText(locale, merchant.nameZh, merchant.nameEn) : presentText(locale, "合作商家", "Partner merchants") };
}

export default async function MerchantDetailPage({ params }: MerchantPageProps) {
  const { slug } = await params;
  const merchant = await fetchMerchantBySlug(slug);
  if (!merchant) notFound();

  const offers = (await fetchPublishedOffers({ source: "merchant" })).filter(
    (o) => o.merchantId === merchant.id,
  );

  return <MerchantDetailView merchant={merchant} offers={offers} />;
}
