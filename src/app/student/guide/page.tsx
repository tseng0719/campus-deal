import { PortalGuideView } from "@/components/guide/PortalGuide";

export const metadata = { title: "學生使用說明" };

export default function StudentGuidePage() {
  return <PortalGuideView role="student" />;
}
