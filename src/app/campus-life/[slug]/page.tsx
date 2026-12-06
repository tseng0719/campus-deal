import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  fetchExploreAreas,
  fetchExploreCategories,
  fetchPublishedExploreItems,
  mapsUrl,
} from "@/lib/data/campus-explore";
import { fetchPublishedOffers } from "@/lib/data/offers";
import { fetchUniversityBySlug } from "@/lib/data/universities";
import { illustrationForCategorySlug } from "@/lib/illustrations";

type CampusHubPageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ category?: string; area?: string }>;
};

export async function generateMetadata({ params }: CampusHubPageProps) {
  const { slug } = await params;
  const university = await fetchUniversityBySlug(slug);
  return {
    title: university
      ? `${university.nameZh}｜校園探索`
      : "Campus Explore",
  };
}

export default async function CampusHubPage({
  params,
  searchParams,
}: CampusHubPageProps) {
  const { slug } = await params;
  const filters = await searchParams;
  const university = await fetchUniversityBySlug(slug);
  if (!university) notFound();

  if (!university.exploreOpen) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center md:px-6">
        <p className="eyebrow text-brand-teal">COMING SOON</p>
        <h1 className="mt-3 font-serif text-4xl text-brand-ink">
          {university.nameZh}
        </h1>
        <p className="mt-4 text-lg text-brand-muted">
          此校校園探索尚未開放。我們不會為了上線而建立虛構店家或學生心得。
        </p>
        <Link
          href="/campus-life"
          className="mt-8 inline-flex bg-brand-deep px-5 py-3 text-brand-cream"
        >
          回到校園探索
        </Link>
      </div>
    );
  }

  const [categories, areas, items, offers] = await Promise.all([
    fetchExploreCategories(),
    fetchExploreAreas(university.id),
    fetchPublishedExploreItems({
      universityId: university.id,
      category: filters.category,
      area: filters.area,
    }),
    fetchPublishedOffers({ university: university.id, source: "admin_curated" }),
  ]);

  const priority = ["fju-freedge", "fju-freedge-howto", "fju-super-easycard", "mrt-fju"];
  const sortedItems = [...items].sort((a, b) => {
    const ai = priority.indexOf(a.slug);
    const bi = priority.indexOf(b.slug);
    if (ai === -1 && bi === -1) return 0;
    if (ai === -1) return 1;
    if (bi === -1) return -1;
    return ai - bi;
  });
  const mapItems = sortedItems.filter((item) => item.lat != null || item.address);

  return (
    <div>
      <section className="relative overflow-hidden bg-brand-cream">
        <div className="absolute inset-0">
          <Image
            src={
              slug === "fju"
                ? "/campus/fju/gate-main.jpg"
                : illustrationForCategorySlug("life")
            }
            alt={slug === "fju" ? "輔仁大學正門實景" : ""}
            fill
            className="object-cover object-center"
            sizes="100vw"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-cream via-brand-cream/88 to-brand-cream/35" />
          <div className="absolute inset-0 bg-gradient-to-t from-brand-cream via-transparent to-brand-cream/40" />
        </div>
        <div className="relative mx-auto max-w-6xl px-4 py-16 md:px-6 md:py-24">
          <p className="text-sm text-brand-muted">
            <Link href="/campus-life" className="hover:text-brand-teal">
              校園探索
            </Link>
            {" / "}
            {university.nameZh}
          </p>
          <p className="mt-6 eyebrow text-brand-teal">STUDENT LIFE DEALS</p>
          <h1 className="mt-3 max-w-3xl font-serif text-4xl leading-tight text-brand-ink md:text-6xl">
            輔大生活優惠誌
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-brand-muted">
            聚焦能真正幫學生省錢、補生活的福利與優惠：食享冰箱、學生證回饋、通學節點。不做普通導覽，也不把一般店家當成合作優惠。
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <span className="bg-brand-coral px-3 py-1 text-sm text-brand-ink">
              學生生活福利
            </span>
            <span className="bg-brand-butter px-3 py-1 text-sm text-brand-ink">
              已公開 {sortedItems.length} 筆生活福利
            </span>
          </div>
          {slug === "fju" ? (
            <p className="mt-4 text-xs text-brand-muted/80">
              主視覺照片來源：Wikimedia Commons（FJU_main_20201225.jpg）
            </p>
          ) : null}
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-12 md:px-6 md:py-16">
        <form className="mb-10 flex flex-wrap gap-2">
          <Link
            href={`/campus-life/${slug}`}
            className={`border-2 px-3 py-1.5 text-sm ${
              !filters.category && !filters.area
                ? "border-brand-deep bg-brand-deep text-brand-cream"
                : "border-brand-deep/20 text-brand-ink"
            }`}
          >
            全部
          </Link>
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/campus-life/${slug}?category=${category.slug}${
                filters.area ? `&area=${filters.area}` : ""
              }`}
              className={`border-2 px-3 py-1.5 text-sm ${
                filters.category === category.slug
                  ? "border-brand-coral bg-brand-coral text-brand-ink"
                  : "border-brand-deep/20 text-brand-ink"
              }`}
            >
              {category.nameZh}
            </Link>
          ))}
        </form>

        <div className="mb-10 flex flex-wrap gap-2">
          {areas.map((area) => (
            <Link
              key={area.id}
              href={`/campus-life/${slug}?area=${area.slug}${
                filters.category ? `&category=${filters.category}` : ""
              }`}
              className={`px-3 py-1.5 text-sm ${
                filters.area === area.slug
                  ? "bg-brand-butter text-brand-ink"
                  : "bg-brand-mint/60 text-brand-ink"
              }`}
            >
              {area.nameZh}
            </Link>
          ))}
        </div>

        <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_22rem]">
          <section className="min-w-0">
            <h2 className="font-serif text-3xl text-brand-ink">學生生活福利</h2>
            <p className="mt-2 text-brand-muted">
              目前公開 {sortedItems.length} 筆可幫你省錢、補生活的查證資訊。
            </p>
            {sortedItems.length ? (
              <div className="mt-6 space-y-6">
                {sortedItems.map((item, index) => {
                  const detailParagraphs = (item.descriptionZh || "")
                    .split(/\n+/)
                    .map((part) => part.trim())
                    .filter(Boolean);
                  const gallery = item.galleryUrls.filter(
                    (url) => url && url !== item.coverImageUrl,
                  );
                  const hasExpanded = Boolean(
                    detailParagraphs.length > 1 ||
                      gallery.length ||
                      item.officialLinks.length,
                  );

                  return (
                    <article
                      key={item.id}
                      className="border-t-2 border-brand-deep/15 pt-6"
                    >
                      <div
                        className={`md:grid md:gap-8 ${
                          hasExpanded
                            ? "md:grid-cols-[1.05fr_0.95fr]"
                            : "md:grid-cols-[1.1fr_0.9fr]"
                        } ${
                          index % 2 === 1
                            ? "md:[&>div:first-child]:order-2"
                            : ""
                        }`}
                      >
                        <div>
                          <div className="flex flex-wrap gap-2">
                            <span className="bg-brand-deep px-2 py-0.5 text-xs text-brand-cream">
                              {item.categoryNameZh}
                            </span>
                            {item.areaNameZh ? (
                              <span className="bg-brand-butter px-2 py-0.5 text-xs text-brand-ink">
                                {item.areaNameZh}
                              </span>
                            ) : null}
                          </div>
                          <h3 className="mt-3 font-serif text-2xl text-brand-ink md:text-3xl">
                            {item.nameZh}
                          </h3>
                          {item.summaryZh ? (
                            <p className="mt-3 text-base leading-7 text-brand-ink/90">
                              {item.summaryZh}
                            </p>
                          ) : null}
                          {detailParagraphs.length ? (
                            <div className="mt-4 space-y-3 text-sm leading-7 text-brand-muted md:text-base">
                              {detailParagraphs.map((paragraph, paragraphIndex) => (
                                <p key={`${item.id}-p-${paragraphIndex}`}>
                                  {paragraph}
                                </p>
                              ))}
                            </div>
                          ) : null}
                          {item.address ? (
                            <p className="mt-4 text-sm text-brand-ink">
                              {item.address}
                            </p>
                          ) : null}
                          {(item.openHours || item.priceRange) && (
                            <p className="mt-2 text-sm text-brand-muted">
                              {[item.openHours, item.priceRange]
                                .filter(Boolean)
                                .join(" · ")}
                            </p>
                          )}
                          {item.officialLinks.length ? (
                            <div className="mt-5 flex flex-wrap gap-2">
                              {item.officialLinks.map((link) => (
                                <a
                                  key={`${link.label}-${link.url}`}
                                  href={link.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex border-2 border-brand-deep bg-brand-deep px-3 py-2 text-sm text-brand-cream transition-colors hover:bg-brand-teal hover:border-brand-teal"
                                >
                                  {link.label}
                                </a>
                              ))}
                            </div>
                          ) : null}
                          <div className="mt-4 flex flex-wrap gap-3 text-sm">
                            {item.sourceUrl ? (
                              <a
                                href={item.sourceUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="underline decoration-brand-coral underline-offset-4"
                              >
                                主要來源
                              </a>
                            ) : null}
                            {item.verifiedAt ? (
                              <span className="text-brand-muted">
                                查證：{item.verifiedAt}
                              </span>
                            ) : null}
                            <a
                              href={mapsUrl(item)}
                              target="_blank"
                              rel="noreferrer"
                              className="font-medium text-brand-teal"
                            >
                              導航 →
                            </a>
                          </div>
                        </div>
                        <div className="mt-4 space-y-3 md:mt-0">
                          <div className="relative aspect-[4/3] bg-brand-peach">
                            <Image
                              src={
                                item.coverImageUrl ||
                                illustrationForCategorySlug("life")
                              }
                              alt={item.nameZh}
                              fill
                              className="object-cover"
                              sizes="420px"
                            />
                            {item.imageCredit ? (
                              <p className="absolute bottom-0 left-0 right-0 bg-brand-deep/70 px-2 py-1 text-[11px] text-brand-cream/85">
                                {item.imageCredit}
                              </p>
                            ) : null}
                          </div>
                          {gallery.length ? (
                            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                              {gallery.map((url) => (
                                <div
                                  key={url}
                                  className="relative aspect-[4/3] bg-brand-mint/40"
                                >
                                  <Image
                                    src={url}
                                    alt={`${item.nameZh} 相關圖片`}
                                    fill
                                    className="object-cover"
                                    sizes="180px"
                                  />
                                </div>
                              ))}
                            </div>
                          ) : null}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="mt-6 border-2 border-dashed border-brand-deep/20 bg-brand-butter/15 px-5 py-10">
                <p className="font-serif text-2xl text-brand-ink">
                  生活福利持續補齊中
                </p>
                <p className="mt-3 max-w-xl text-brand-muted">
                  目前尚無已查證的學生生活優惠。管理員可在後台新增草稿，查證完成後再上架。
                </p>
              </div>
            )}
          </section>

          <aside className="space-y-6 xl:sticky xl:top-24 xl:self-start">
            <div className="bg-brand-deep px-6 py-7 text-brand-cream md:px-7 md:py-8">
              <p className="font-serif text-sm tracking-[0.14em] text-brand-butter">
                MAP
              </p>
              <h2 className="mt-3 font-serif text-2xl leading-snug text-brand-cream">
                福利據點導航
              </h2>
              <p className="mt-4 text-sm leading-7 text-brand-cream/80">
                直接導向食享冰箱、捷運站等生活據點。沒有座標時會改以地址搜尋。
              </p>
              <ul className="mt-6 space-y-4">
                {mapItems.length ? (
                  mapItems.map((item) => (
                    <li
                      key={item.id}
                      className="border-t border-brand-cream/25 pt-4"
                    >
                      <p className="font-medium leading-snug text-brand-cream">
                        {item.nameZh}
                      </p>
                      <p className="mt-2 text-sm leading-6 text-brand-cream/70">
                        {item.areaNameZh || item.address || "地點待補"}
                      </p>
                      <a
                        href={mapsUrl(item)}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-3 inline-flex border border-brand-butter px-3 py-1.5 text-sm text-brand-butter transition-colors hover:bg-brand-butter hover:text-brand-deep"
                      >
                        開啟導航
                      </a>
                    </li>
                  ))
                ) : (
                  <li className="text-sm leading-6 text-brand-cream/80">
                    尚無可標示於地圖的公開地點。
                  </li>
                )}
              </ul>
            </div>

            <div className="border-2 border-brand-coral/40 bg-brand-peach/50 px-6 py-7 md:px-7">
              <p className="font-serif text-sm tracking-[0.14em] text-brand-coral">
                NATIONAL DEALS
              </p>
              <h2 className="mt-3 font-serif text-2xl leading-snug text-brand-ink">
                全國性學生優惠
              </h2>
              <p className="mt-4 text-sm leading-7 text-brand-muted">
                與輔大專屬探索分開呈現。以下為官方整理的全國／通用優惠。
              </p>
              <ul className="mt-5 space-y-4">
                {offers.slice(0, 4).map((offer) => (
                  <li key={offer.id} className="border-t border-brand-deep/10 pt-3">
                    <Link
                      href={`/offers/${offer.slug}`}
                      className="font-medium leading-snug text-brand-ink hover:text-brand-teal"
                    >
                      {offer.titleZh}
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                href="/offers?source=admin_curated"
                className="mt-6 inline-flex text-sm text-brand-ink underline decoration-brand-butter decoration-2 underline-offset-6"
              >
                查看全部官方優惠
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
