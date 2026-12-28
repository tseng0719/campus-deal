import { PortalGuideView } from "@/components/guide/PortalGuide";
import { getRequestLocale, tx } from "@/lib/i18n/server";

export async function generateMetadata() {
  const locale = await getRequestLocale();
  return { title: tx(locale, "商家使用說明", "Merchant guide") };
}

export default function MerchantGuidePage() {
  return <PortalGuideView role="merchant" />;
}
