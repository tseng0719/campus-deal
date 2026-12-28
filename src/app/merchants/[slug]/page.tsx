import Link from "next/link";
import { notFound } from "next/navigation";
import { MerchantLocation } from "@/components/merchants/MerchantLocation";
import { OfferCard } from "@/components/offers/OfferCard";
import { ContentPhoto } from "@/components/ui/ContentPhoto";
import { merchantMapTarget } from "@/lib/merchant-location";
import { fetchMerchantBySlug } from "@/lib/data/merchants";
import { fetchPublishedOffers } from "@/lib/data/offers";

type MerchantPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: MerchantPageProps) {
  const { slug } = await params;
  const merchant = await fetchMerchantBySlug(slug);
  return { title: merchant ? merchant.nameZh : "合作商家" };
}

export default async function MerchantDetailPage({ params }: MerchantPageProps) {
  const { slug } = await params;
  const merchant = await fetchMerchantBySlug(slug);
  if (!merchant) notFound();

  const offers = (await fetchPublishedOffers({ source: "merchant" })).filter(
    (o) => o.merchantId === merchant.id,
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:px-6 md:py-16">
      <p className="text-sm text-brand-muted">
        <Link href="/merchants" className="font-semibold text-brand-teal hover:underline">
          合作商家
        </Link>
        {" / "}
        {merchant.nameZh}
      </p>
      <div className="mt-6 flex flex-col gap-6 md:flex-row md:items-center">
        <ContentPhoto src={merchant.coverImage} alt={merchant.nameZh} className="aspect-[4/3] w-full rounded-[1.5rem] md:w-80" sizes="(max-width: 768px) 100vw, 320px" />
        <div className="min-w-0">
          <p className="page-chip bg-brand-butter/60 text-brand-deep">{merchant.city}</p>
          <h1 className="magazine-title mt-3 text-4xl">{merchant.nameZh}</h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-brand-muted">
            {merchant.descriptionZh || merchant.shortDescriptionZh}
          </p>
          {merchant.address && !merchantMapTarget(merchant.address, merchant.city) ? (
            <p className="mt-3 text-sm font-semibold text-brand-teal">{merchant.address}</p>
          ) : null}
        </div>
      </div>

      <MerchantLocation name={merchant.nameZh} address={merchant.address ?? ""} city={merchant.city} />

      <h2 className="mt-12 font-serif text-2xl text-brand-deep">進行中優惠</h2>
      {offers.length ? (
        <div className="magazine-masonry mt-6">
          {offers.map((offer) => (
            <OfferCard key={offer.id} offer={offer} layout="compact" />
          ))}
        </div>
      ) : (
        <p className="mt-6 py-8 text-center text-brand-muted">目前沒有進行中的合作優惠。</p>
      )}
    </div>
  );
}
