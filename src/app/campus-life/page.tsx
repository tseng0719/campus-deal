import Link from "next/link";
import {
  fetchUniversities,
  fetchUniversityRegions,
} from "@/lib/data/universities";

type CampusLifePageProps = {
  searchParams: Promise<{ q?: string; region?: string }>;
};

export const metadata = {
  title: "Campus Explore / 校園探索",
};

export default async function CampusLifePage({
  searchParams,
}: CampusLifePageProps) {
  const params = await searchParams;
  const [universities, regions] = await Promise.all([
    fetchUniversities({ q: params.q, region: params.region }),
    fetchUniversityRegions(),
  ]);
  const open = universities.filter((u) => u.exploreOpen);
  const closed = universities.filter((u) => !u.exploreOpen);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:px-6 md:py-16">
      <p className="eyebrow text-brand-teal">CAMPUS EXPLORE</p>
      <h1 className="mt-3 max-w-3xl font-serif text-4xl leading-tight text-brand-ink md:text-5xl">
        校園探索
      </h1>
      <p className="mt-4 max-w-2xl text-lg leading-8 text-brand-muted">
        選擇就讀的學校，查看能真正幫助學生生活的福利與優惠（例如食享冰箱、學生證回饋）。第一階段正式開放輔仁大學；其他學校保留架構，尚未開放探索。
      </p>

      <form className="mt-10 grid gap-3 border-2 border-brand-deep/15 bg-brand-butter/20 p-4 md:grid-cols-[1.4fr_1fr_auto] md:p-5">
        <input
          name="q"
          defaultValue={params.q}
          placeholder="搜尋學校名稱"
          className="border-2 border-brand-deep/20 bg-brand-cream px-3 py-2.5 text-base outline-none focus:border-brand-deep"
        />
        <select
          name="region"
          defaultValue={params.region ?? ""}
          className="border-2 border-brand-deep/20 bg-brand-cream px-3 py-2.5 text-base outline-none focus:border-brand-deep"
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
          className="bg-brand-deep px-5 py-2.5 text-base font-medium text-brand-cream"
        >
          篩選
        </button>
      </form>

      <section className="mt-12">
        <div className="mb-5 flex items-end justify-between gap-4">
          <h2 className="font-serif text-3xl text-brand-ink">已開放探索</h2>
          <span className="bg-brand-coral px-2 py-1 text-sm text-brand-ink">
            {open.length} 所
          </span>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          {open.map((university) => (
            <Link
              key={university.id}
              href={`/campus-life/${university.slug}`}
              className="group border-2 border-brand-deep bg-brand-deep p-7 text-brand-cream transition-colors hover:bg-brand-teal md:p-8"
            >
              <p className="text-sm text-brand-butter">
                {university.region || university.city}
              </p>
              <h3 className="mt-2 font-serif text-3xl leading-snug">
                {university.nameZh}
              </h3>
              <p className="mt-3 text-base text-brand-cream/75">
                {university.areaLabelZh || "校園生活探險誌"}
              </p>
              <p className="mt-6 text-sm text-brand-butter">進入探索 →</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-14">
        <div className="mb-5 flex items-end justify-between gap-4">
          <h2 className="font-serif text-3xl text-brand-ink">尚未開放探索</h2>
          <span className="border-2 border-brand-deep/20 px-2 py-1 text-sm text-brand-muted">
            {closed.length} 所
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {closed.map((university) => (
            <div
              key={university.id}
              className="border border-brand-deep/15 bg-brand-cream px-5 py-5 opacity-80"
            >
              <p className="text-sm text-brand-muted">
                {university.region || university.city}
              </p>
              <h3 className="mt-1 font-serif text-xl text-brand-ink">
                {university.nameZh}
              </h3>
              <p className="mt-3 inline-block bg-brand-butter/50 px-2 py-0.5 text-xs text-brand-ink">
                尚未開放探索
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
