import { MerchantsIndex } from "@/components/merchants/MerchantsIndex";
import { fetchApprovedMerchants } from "@/lib/data/merchants";
import { getRequestLocale, tx } from "@/lib/i18n/server";

export async function generateMetadata() {
  const locale = await getRequestLocale();
  return { title: tx(locale, "合作商家", "Partner Merchants") };
}

export default async function MerchantsPage() {
  const merchants = await fetchApprovedMerchants();
  return <MerchantsIndex merchants={merchants} />;
}
