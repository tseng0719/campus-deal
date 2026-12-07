import { CampusLifeIndex } from "@/components/campus-life/CampusLifeIndex";
import { fetchUniversities } from "@/lib/data/universities";

export const metadata = {
  title: "Campus Deals / 校園優惠",
};

export default async function CampusLifeIndexPage() {
  const universities = await fetchUniversities();
  return <CampusLifeIndex universities={universities} />;
}
