import Link from "next/link";
import { SectionHeading } from "@/components/ui/SectionHeading";
import {
  fetchUniversities,
  fetchUniversityRegions,
} from "@/lib/data/universities";

type CampusLifePageProps = {
  searchParams: Promise<{ q?: string; region?: string }>;
};

export const metadata = {
  title: "Campus Life / 校園生活圈",
};

export default async function CampusLifePage({
  searchParams,
}: CampusLifePageProps) {
  const params = await searchParams;
  const [universities, regions] = await Promise.all([
    fetchUniversities({ q: params.q, region: params.region }),
    fetchUniversityRegions(),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:px-6 md:py-16">
      <SectionHeading
        eyebrow="CAMPUS LIFE"
        title="探索你的校園生活圈"
        description="選擇就讀的學校，找到適合你的生活優惠。目前只顯示已查證、可追溯來源的公開優惠資訊。"
      />

      <form className="mb-8 grid gap-3 border border-brand-deep/10 bg-[#F3EFE3] p-4 md:grid-cols-[1.4fr_1fr_auto] md:p-5">
        <input
          name="q"
          defaultValue={params.q}
          placeholder="搜尋學校名稱"
          className="border border-brand-deep/15 bg-brand-cream px-3 py-2.5 text-base outline-none focus:border-brand-teal"
        />
        <select
          name="region"
          defaultValue={params.region ?? ""}
          className="border border-brand-deep/15 bg-brand-cream px-3 py-2.5 text-base outline-none focus:border-brand-teal"
        >
          <option value="">全部縣市</option>
          {regions.map((region) => (
            <option key={region} value={region}>
              {region}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="bg-brand-deep px-5 py-2.5 text-base text-brand-cream"
        >
          篩選
        </button>
      </form>

      <p className="mb-6 text-sm text-brand-deep/55">
        共 {universities.length} 所大專校院
      </p>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {universities.map((university) => (
          <Link
            key={university.id}
            href={`/campus-life/${university.slug}`}
            className="group border border-brand-deep/10 bg-brand-cream p-6 transition-colors hover:border-brand-deep/30"
          >
            <p className="text-sm text-brand-teal">
              {university.region || university.city}
            </p>
            <h2 className="mt-2 font-serif text-2xl leading-snug text-brand-deep group-hover:text-brand-teal">
              {university.nameZh}
            </h2>
            <p className="mt-3 text-base text-brand-deep/65">
              {university.areaLabelZh || "校園生活優惠專區"}
            </p>
            <p className="mt-4 text-sm text-brand-deep/45">
              {university.nameEn}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
