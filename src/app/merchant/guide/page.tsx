import { PortalGuideView } from "@/components/guide/PortalGuide";

export const metadata = { title: "商家使用說明" };

export default function MerchantGuidePage() {
  return <PortalGuideView role="merchant" />;
}
