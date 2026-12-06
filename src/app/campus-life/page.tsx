import Link from "next/link";
import { fetchUniversities } from "@/lib/data/universities";

export const metadata = {
  title: "Campus Deals / 校園優惠",
};

export default async function CampusLifeIndexPage() {
  const universities = await fetchUniversities();
  const open = universities.filter((u) => u.exploreOpen);
  const closed = universities.filter((u) => !u.exploreOpen);

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-12 md:px-6 md:py-16">
      <p className="eyebrow text-brand-teal">CAMPUS DEALS</p>
      <h1 className="mt-3 max-w-3xl font-serif text-4xl leading-tight text-brand-ink md:text-5xl">
        校園優惠
      </h1>
      <p className="mt-4 max-w-2xl text-base leading-8 text-brand-muted md:text-lg">
        大學生專屬折扣與福利入口。第一階段以輔仁大學為主要經營對象；只收錄可確認的學生優惠，不做觀光導覽。
      </p>

      <section className="mt-12">
        <h2 className="font-serif text-2xl text-brand-ink md:text-3xl">
          已開放
        </h2>
        <div className="mt-6 grid grid-cols-12 gap-4">
          {open.map((university) => (
            <Link
              key={university.id}
              href={`/campus-life/${university.slug}`}
              className="col-span-12 border border-brand-deep/15 bg-brand-peach/40 px-5 py-6 transition-colors hover:border-brand-deep sm:col-span-6 lg:col-span-4"
            >
              <p className="text-xs tracking-[0.14em] text-brand-teal uppercase">
                Open
              </p>
              <h3 className="mt-2 font-serif text-2xl text-brand-ink">
                {university.nameZh}
              </h3>
              <p className="mt-2 text-sm text-brand-muted">
                {university.city}
                {university.areaLabelZh ? ` · ${university.areaLabelZh}` : ""}
              </p>
            </Link>
          ))}
          {!open.length ? (
            <p className="col-span-12 text-brand-muted">尚無已開放學校。</p>
          ) : null}
        </div>
      </section>

      <section className="mt-14">
        <h2 className="font-serif text-2xl text-brand-ink md:text-3xl">
          即將開放
        </h2>
        <p className="mt-2 text-sm text-brand-muted">
          尚未開放的學校不會顯示虛構優惠。
        </p>
        <div className="mt-6 grid grid-cols-12 gap-3">
          {closed.map((university) => (
            <div
              key={university.id}
              className="col-span-6 border border-brand-deep/10 px-4 py-4 sm:col-span-4 lg:col-span-3"
            >
              <h3 className="font-serif text-lg text-brand-ink">
                {university.nameZh}
              </h3>
              <p className="mt-1 text-xs text-brand-muted">{university.city}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
