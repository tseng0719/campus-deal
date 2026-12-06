import Link from "next/link";
import { notFound } from "next/navigation";
import { OfferCard } from "@/components/offers/OfferCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { fetchPublishedOffers } from "@/lib/data/offers";
import { fetchUniversityBySlug } from "@/lib/data/universities";

type CampusHubPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: CampusHubPageProps) {
  const { slug } = await params;
  const university = await fetchUniversityBySlug(slug);
  return {
    title: university
      ? `${university.nameZh}｜校園生活圈`
      : "Campus Life",
  };
}

export default async function CampusHubPage({ params }: CampusHubPageProps) {
  const { slug } = await params;
  const university = await fetchUniversityBySlug(slug);
  if (!university) notFound();

  const offers = await fetchPublishedOffers({ university: university.id });
  const curated = offers.filter((o) => o.sourceType === "admin_curated");
  const partner = offers.filter((o) => o.sourceType === "merchant");

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:px-6 md:py-16">
      <p className="text-sm text-brand-deep/55">
        <Link href="/campus-life" className="hover:text-brand-teal">
          校園生活圈
        </Link>
        {" / "}
        {university.nameZh}
      </p>

      <SectionHeading
        className="mt-4"
        eyebrow={university.region || university.city}
        title={university.nameZh}
        description={
          university.areaLabelZh
            ? `${university.areaLabelZh}｜整理已查證的官方優惠與通過審核的合作優惠。不會顯示虛構的學生心得或未驗證商家。`
            : "整理已查證的官方優惠與通過審核的合作優惠。不會顯示虛構的學生心得或未驗證商家。"
        }
      />

      <div className="mb-10 grid gap-4 border border-brand-deep/10 bg-[#F7F3E8] p-5 md:grid-cols-3 md:p-6">
        <div>
          <p className="text-sm text-brand-teal">學校英文名</p>
          <p className="mt-1 text-base text-brand-deep">{university.nameEn}</p>
        </div>
        <div>
          <p className="text-sm text-brand-teal">所在縣市</p>
          <p className="mt-1 text-base text-brand-deep">
            {university.region || university.city}
          </p>
        </div>
        <div>
          <p className="text-sm text-brand-teal">學校信箱網域</p>
          <p className="mt-1 text-base text-brand-deep">
            {university.emailDomain || "待補齊"}
          </p>
        </div>
      </div>

      <section className="mb-12">
        <h2 className="font-serif text-2xl text-brand-deep">官方優惠資訊</h2>
        <p className="mt-2 text-base text-brand-deep/65">
          含全國通用與適用本校的已查證公開資訊。每筆皆保留來源與查證日期。
        </p>
        {curated.length ? (
          <div className="mt-6 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {curated.map((offer) => (
              <OfferCard key={offer.id} offer={offer} layout="magazine" />
            ))}
          </div>
        ) : (
          <p className="mt-6 border border-dashed border-brand-deep/20 px-4 py-8 text-brand-deep/60">
            目前尚無標註適用本校的官方優惠。你仍可到
            <Link href="/offers?source=admin_curated" className="mx-1 text-brand-teal">
              探索優惠
            </Link>
            查看全國通用項目。
          </p>
        )}
      </section>

      <section>
        <h2 className="font-serif text-2xl text-brand-deep">平台合作優惠</h2>
        <p className="mt-2 text-base text-brand-deep/65">
          僅顯示通過審核、適用本校的真實合作商家優惠。
        </p>
        {partner.length ? (
          <div className="mt-6 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {partner.map((offer) => (
              <OfferCard key={offer.id} offer={offer} layout="compact" />
            ))}
          </div>
        ) : (
          <div className="mt-6 border border-brand-deep/10 bg-brand-mint/30 px-5 py-8">
            <p className="font-serif text-xl text-brand-deep">
              下一個校園好夥伴，正在路上。
            </p>
            <p className="mt-3 max-w-xl text-base leading-7 text-brand-deep/70">
              我們正在尋找願意為 {university.nameZh}{" "}
              學生提供專屬優惠的店家。若你是店家，歡迎申請合作。
            </p>
            <Link
              href="/register/merchant"
              className="mt-5 inline-flex border border-brand-deep/25 px-4 py-2 text-brand-deep hover:border-brand-deep"
            >
              成為合作商家 →
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
