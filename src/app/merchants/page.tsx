import { MerchantsIndex } from "@/components/merchants/MerchantsIndex";
import { fetchApprovedMerchants } from "@/lib/data/merchants";

export const metadata = {
  title: "Partner Merchants / 合作商家",
};

export default async function MerchantsPage() {
  const merchants = await fetchApprovedMerchants();
  return <MerchantsIndex merchants={merchants} />;
}
