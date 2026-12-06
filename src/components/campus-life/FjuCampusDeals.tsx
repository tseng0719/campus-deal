"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent } from "react";
import { illustrationForCategorySlug } from "@/lib/illustrations";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import type {
  CampusExploreCategory,
  CampusExploreItem,
  Offer,
  University,
} from "@/lib/types";

type FjuCampusDealsProps = {
  university: University;
  categories: CampusExploreCategory[];
  items: CampusExploreItem[];
  allItems: CampusExploreItem[];
  offers: Offer[];
  filters: { category?: string; q?: string };
};

const copy = {
  "zh-TW": {
    heroTitle: "輔大學生優惠",
    heroEn: "FJU CAMPUS DEAL",
    heroLead: "帶著學生證，慢慢逛出校園裡值得收藏的好康。",
    lifeTitle: "校園福利",
    lifeEn: "CAMPUS LIFE",
    all: "全部",
    search: "搜尋優惠",
    viewDetail: "查看詳細資訊 →",
    moreTitle: "學生優惠一覽",
    nationalTitle: "全國學生優惠",
    viewAll: "查看全部",
    empty: "這個條件下尚無已上架的學生優惠。",
    publicInfo: "公開優惠",
    partner: "平台合作",
    eligibility: "適用",
    period: "期限",
    howTo: "用法",
    source: "來源",
    verified: "查證",
  },
  en: {
    heroTitle: "FJU Student Deals",
    heroEn: "FJU CAMPUS DEAL",
    heroLead: "Bring your student ID and collect the campus deals worth keeping.",
    lifeTitle: "Campus benefits",
    lifeEn: "CAMPUS LIFE",
    all: "All",
    search: "Search deals",
    viewDetail: "View details →",
    moreTitle: "Student deals",
    nationalTitle: "Nationwide deals",
    viewAll: "View all",
    empty: "No published student deals for this filter.",
    publicInfo: "Public info",
    partner: "Partner",
    eligibility: "Who",
    period: "When",
    howTo: "How",
    source: "Source",
    verified: "Verified",
  },
} as const;

function hrefFor(slug: string, next: { category?: string; q?: string }) {
  const params = new URLSearchParams();
  if (next.category) params.set("category", next.category);
  if (next.q) params.set("q", next.q);
  const q = params.toString();
  return q ? `/campus-life/${slug}?${q}` : `/campus-life/${slug}`;
}

function offerTitle(offer: Offer, locale: "zh-TW" | "en") {
  return locale === "en" && offer.titleEn ? offer.titleEn : offer.titleZh;
}

function Sticker({
  src,
  alt = "",
  className = "",
  sizes = "160px",
  priority = false,
}: {
  src: string;
  alt?: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  return (
    <div className={`pointer-events-none absolute ${className}`}>
      <Image
        src={src}
        alt={alt}
        fill
        className="object-contain drop-shadow-[2px_3px_0_rgba(46,77,68,0.08)]"
        sizes={sizes}
        priority={priority}
      />
    </div>
  );
}

export function FjuCampusDeals({
  university,
  categories,
  items,
  allItems,
  offers,
  filters,
}: FjuCampusDealsProps) {
  const { locale } = useLocale();
  const t = copy[locale];
  const router = useRouter();
  const slug = university.slug || "fju";

  const activeCategories = categories.filter((category) =>
    allItems.some((item) => item.categorySlug === category.slug),
  );

  const featured =
    items.find((item) => item.slug === "fju-freedge") || items[0];

  function onSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const q = String(form.get("q") ?? "").trim();
    router.push(
      hrefFor(slug, {
        category: filters.category,
        q: q || undefined,
      }),
    );
  }

  return (
    <div className="bg-[#f8f1e6] text-[#3d4a46]">
      {/* 文青日系 sticker hero */}
      <section className="relative overflow-hidden border-b border-[#e5d8c4]">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              "radial-gradient(rgba(46,77,68,0.06) 0.8px, transparent 0.8px)",
            backgroundSize: "3px 3px",
          }}
        />

        <div className="relative mx-auto max-w-[1120px] px-4 py-8 md:px-6 md:py-10">
          <div className="relative min-h-[420px] md:min-h-[500px]">
            {/* soft mint stage */}
            <div className="absolute left-1/2 top-[8%] h-[78%] w-[92%] -translate-x-1/2 rounded-[48%_52%_45%_55%/55%_48%_52%_45%] bg-[#d8ebe4]/70 md:w-[88%]" />

            {/* left character + props */}
            <Sticker
              src="/campus/fju/stickers/girl-binoculars.png"
              className="left-[-2%] top-[12%] h-[210px] w-[180px] sm:left-[0%] sm:h-[250px] sm:w-[210px] md:left-[2%] md:top-[8%] md:h-[300px] md:w-[250px]"
              sizes="250px"
              priority
            />
            <Sticker
              src="/campus/fju/stickers/ramen.png"
              className="left-[18%] bottom-[6%] h-[110px] w-[130px] rotate-[-8deg] sm:left-[20%] sm:h-[130px] sm:w-[150px] md:left-[22%] md:bottom-[8%] md:h-[150px] md:w-[170px]"
              sizes="170px"
            />
            <Sticker
              src="/campus/fju/stickers/books.png"
              className="left-[6%] bottom-[4%] hidden h-[90px] w-[140px] rotate-[6deg] sm:block md:left-[8%] md:h-[100px] md:w-[160px]"
              sizes="160px"
            />
            <Sticker
              src="/campus/fju/stickers/id-card.png"
              className="left-[28%] top-[10%] h-[70px] w-[95px] rotate-[12deg] sm:h-[80px] sm:w-[110px] md:left-[30%] md:top-[12%] md:h-[90px] md:w-[120px]"
              sizes="120px"
            />

            {/* right character + props */}
            <Sticker
              src="/campus/fju/stickers/girl-tote.png"
              className="right-[-2%] top-[10%] h-[210px] w-[140px] sm:right-[0%] sm:h-[250px] sm:w-[160px] md:right-[3%] md:top-[6%] md:h-[300px] md:w-[190px]"
              sizes="190px"
              priority
            />
            <Sticker
              src="/campus/fju/stickers/melonpan.png"
              className="right-[16%] bottom-[4%] h-[100px] w-[150px] rotate-[4deg] sm:right-[18%] sm:h-[120px] sm:w-[180px] md:right-[20%] md:h-[140px] md:w-[200px]"
              sizes="200px"
            />
            <Sticker
              src="/campus/fju/stickers/boba.png"
              className="right-[4%] bottom-[18%] h-[120px] w-[80px] rotate-[-4deg] sm:h-[140px] sm:w-[90px] md:right-[6%] md:h-[160px] md:w-[100px]"
              sizes="100px"
            />
            <Sticker
              src="/campus/fju/stickers/icecream.png"
              className="right-[28%] top-[14%] h-[100px] w-[60px] rotate-[10deg] sm:h-[120px] sm:w-[70px] md:right-[30%] md:top-[12%] md:h-[140px] md:w-[80px]"
              sizes="80px"
            />
            <Sticker
              src="/campus/fju/stickers/coupon.png"
              className="right-[22%] top-[8%] h-[70px] w-[95px] rotate-[-12deg] sm:h-[80px] sm:w-[110px] md:right-[24%] md:h-[90px] md:w-[120px]"
              sizes="120px"
            />

            {/* center title over yellow blob */}
            <div className="relative z-10 flex min-h-[420px] flex-col items-center justify-center px-4 text-center md:min-h-[500px]">
              <div className="relative px-6 py-8 sm:px-10">
                <Image
                  src="/campus/fju/stickers/blob-yellow.png"
                  alt=""
                  width={320}
                  height={200}
                  className="pointer-events-none absolute left-1/2 top-1/2 w-[min(88vw,22rem)] -translate-x-1/2 -translate-y-1/2 opacity-90"
                />
                <p className="relative text-xs tracking-[0.24em] text-[#a64435]">
                  {t.heroEn}
                </p>
                <h1 className="relative mt-2 font-serif text-[clamp(2.2rem,5.5vw,3.8rem)] leading-[1.15] text-[#2e4d44]">
                  {t.heroTitle}
                </h1>
                <p className="relative mx-auto mt-4 max-w-sm text-sm leading-7 text-[#5c6964]">
                  {t.heroLead}
                </p>
                <p className="relative mt-3 text-xs text-[#8a7b6a]">
                  {locale === "en" ? university.nameEn : university.nameZh}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* soft intro + deals */}
      <div className="mx-auto max-w-[1080px] px-4 py-10 md:px-6 md:py-12">
        {featured ? (
          <section className="mb-12 grid items-center gap-8 md:grid-cols-[0.95fr_1.05fr]">
            <div className="relative mx-auto aspect-square w-full max-w-[280px]">
              <Image
                src="/campus/fju/stickers/ramen.png"
                alt=""
                fill
                className="object-contain"
                sizes="280px"
              />
            </div>
            <div>
              <p className="text-xs tracking-[0.2em] text-[#a64435]">
                {t.lifeEn}
              </p>
              <h2 className="mt-2 font-serif text-3xl text-[#2e4d44]">
                {t.lifeTitle}
              </h2>
              <p className="mt-1 font-serif text-xl text-[#a64435]">
                {featured.discountLabel}
              </p>
              <h3 className="mt-3 font-serif text-2xl text-[#2e4d44]">
                {featured.brandNameZh || featured.nameZh}
              </h3>
              <p className="mt-3 max-w-lg text-sm leading-7 text-[#5c6964]">
                {featured.summaryZh}
              </p>
              <a
                href={`#deal-${featured.slug}`}
                className="mt-5 inline-flex text-sm text-[#a64435] underline underline-offset-6"
              >
                {t.viewDetail}
              </a>
            </div>
          </section>
        ) : null}

        <div className="flex flex-col gap-4 border-t border-[#e5d8c4] pt-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1 text-sm">
            <Link
              href={hrefFor(slug, { q: filters.q })}
              className={`rounded-full px-4 py-1.5 ${
                !filters.category
                  ? "bg-[#a64435] text-[#f8f1e6]"
                  : "text-[#5c6964] hover:text-[#2e4d44]"
              }`}
            >
              {t.all}
            </Link>
            {activeCategories.map((category) => (
              <span key={category.id} className="inline-flex items-center">
                <span className="mx-2 hidden h-4 w-px bg-[#d7cbb8] sm:inline-block" />
                <Link
                  href={hrefFor(slug, {
                    category: category.slug,
                    q: filters.q,
                  })}
                  className={`rounded-full px-3 py-1.5 ${
                    filters.category === category.slug
                      ? "bg-[#a64435] text-[#f8f1e6]"
                      : "text-[#5c6964] hover:text-[#2e4d44]"
                  }`}
                >
                  {locale === "en"
                    ? category.nameEn || category.nameZh
                    : category.nameZh}
                </Link>
              </span>
            ))}
          </div>
          <form
            onSubmit={onSearch}
            className="flex w-full max-w-xs items-center gap-2 rounded-full border border-[#d7cbb8] bg-[#faf6ec] px-3 py-2"
          >
            <span aria-hidden className="text-[#8a7b6a]">
              ⌕
            </span>
            <input
              name="q"
              type="search"
              defaultValue={filters.q ?? ""}
              placeholder={t.search}
              className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[#a39686]"
            />
          </form>
        </div>

        <section className="mt-10">
          <h2 className="font-serif text-2xl text-[#2e4d44]">{t.moreTitle}</h2>
          {items.length ? (
            <ol className="mt-4 divide-y divide-dashed divide-[#e0d3bf]">
              {items.map((item, index) => (
                <li
                  key={item.id}
                  id={`deal-${item.slug}`}
                  className="scroll-mt-28 grid grid-cols-12 gap-4 py-7 md:gap-6"
                >
                  <div className="col-span-12 flex gap-3 sm:col-span-4 md:col-span-3">
                    <span className="mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#a64435] text-xs font-medium text-[#f8f1e6]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#e0d3bf] bg-[#efe4d2]">
                      <Image
                        src={
                          item.coverImageUrl ||
                          illustrationForCategorySlug(
                            item.categorySlug || "life",
                          )
                        }
                        alt={item.brandNameZh || item.nameZh}
                        fill
                        className="object-cover"
                        sizes="220px"
                      />
                    </div>
                  </div>
                  <div className="col-span-12 sm:col-span-8 md:col-span-9">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-xs tracking-[0.14em] text-[#9a8a78]">
                          {item.dealKind === "partner"
                            ? t.partner
                            : t.publicInfo}
                        </p>
                        <h3 className="mt-1 font-serif text-xl text-[#2e4d44] md:text-2xl">
                          {item.brandNameZh || item.nameZh}
                        </h3>
                      </div>
                      <p className="font-serif text-2xl text-[#a64435] md:text-3xl">
                        {item.discountLabel}
                      </p>
                    </div>
                    <p className="mt-3 text-sm leading-7 text-[#5f5448]">
                      {item.summaryZh}
                    </p>
                    <div className="mt-4 space-y-1 text-sm text-[#6f6254]">
                      {item.eligibilityZh ? (
                        <p>
                          <span className="text-[#2e4d44]">{t.eligibility}：</span>
                          {item.eligibilityZh}
                        </p>
                      ) : null}
                      {item.periodNoteZh || item.openHours ? (
                        <p>
                          <span className="text-[#2e4d44]">{t.period}：</span>
                          {item.periodNoteZh || item.openHours}
                        </p>
                      ) : null}
                      {item.howToUseZh ? (
                        <p>
                          <span className="text-[#2e4d44]">{t.howTo}：</span>
                          {item.howToUseZh}
                        </p>
                      ) : null}
                      {item.sourceUrl ? (
                        <p>
                          <span className="text-[#2e4d44]">{t.source}：</span>
                          <a
                            href={item.sourceUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="underline decoration-[#a64435] underline-offset-4"
                          >
                            {locale === "en" ? "Open" : "查看"}
                          </a>
                          {item.verifiedAt
                            ? ` · ${t.verified} ${item.verifiedAt}`
                            : ""}
                        </p>
                      ) : null}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-8 text-[#6f6254]">{t.empty}</p>
          )}
        </section>
      </div>

      <section className="border-t border-[#e0d3bf] bg-[#efe4d2]">
        <div className="mx-auto max-w-[1080px] px-4 py-10 md:px-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="font-serif text-2xl text-[#2e4d44]">
              {t.nationalTitle}
            </h2>
            <Link
              href="/offers?source=admin_curated"
              className="text-sm text-[#a64435] underline underline-offset-4"
            >
              {t.viewAll}
            </Link>
          </div>
          <ul className="mt-6 grid gap-3 md:grid-cols-2">
            {offers.slice(0, 6).map((offer, index) => (
              <li key={offer.id}>
                <Link
                  href={`/offers/${offer.slug}`}
                  className="flex items-center gap-3 rounded-2xl border border-[#e0d3bf] bg-[#faf6ec] px-3 py-3 hover:border-[#a64435]"
                >
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#2e4d44] text-[11px] text-[#faf6ec]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0 flex-1 truncate font-serif text-base text-[#2e4d44]">
                    {offerTitle(offer, locale)}
                  </span>
                  <span className="shrink-0 font-serif text-lg text-[#a64435]">
                    {offer.discountLabel || "→"}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
