import Link from "next/link";
import { notFound } from "next/navigation";
import { OfferCard } from "@/components/offers/OfferCard";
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
      <p className="text-sm text-brand-deep/55">
        <Link href="/merchants" className="hover:text-brand-teal">
          合作商家
        </Link>
        {" / "}
        {merchant.nameZh}
      </p>
      <h1 className="mt-4 font-serif text-4xl text-brand-deep">{merchant.nameZh}</h1>
      <p className="mt-2 text-brand-teal">{merchant.city}</p>
      <p className="mt-4 max-w-2xl text-base leading-7 text-brand-deep/70">
        {merchant.descriptionZh || merchant.shortDescriptionZh}
      </p>
      {merchant.address ? (
        <p className="mt-3 text-sm text-brand-deep/55">{merchant.address}</p>
      ) : null}

      <h2 className="mt-12 font-serif text-2xl text-brand-deep">進行中優惠</h2>
      {offers.length ? (
        <div className="mt-6 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {offers.map((offer) => (
            <OfferCard key={offer.id} offer={offer} layout="compact" />
          ))}
        </div>
      ) : (
        <p className="mt-6 text-brand-deep/60">目前沒有進行中的合作優惠。</p>
      )}
    </div>
  );
}
