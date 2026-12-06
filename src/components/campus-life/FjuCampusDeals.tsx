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
    lifeTitle: "校園福利",
    lifeEn: "FJU CAMPUS LIFE",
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
    lifeTitle: "Campus benefits",
    lifeEn: "FJU CAMPUS LIFE",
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

function Scribble({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 120 14" fill="none" aria-hidden>
      <path
        d="M3 9C18 3 36 11 54 6C72 2 90 11 117 5"
        stroke="#E6B94E"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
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
    <div className="bg-[#f7f0e4] text-[#3d4a46]">
      {/* Collage hero — no page-level top nav */}
      <section className="relative overflow-hidden px-4 pb-6 pt-4 md:px-6 md:pb-8 md:pt-6">
        <div className="relative mx-auto max-w-[1120px]">
          {/* Teal organic stage */}
          <div className="relative min-h-[420px] overflow-hidden rounded-[2.5rem] bg-[#5f9e96] sm:min-h-[480px] md:min-h-[520px] md:rounded-[3rem]">
            <svg
              className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
              viewBox="0 0 1120 520"
              preserveAspectRatio="none"
              aria-hidden
            >
              <path
                d="M0 80C180 20 320 120 480 70C650 20 780 110 920 60C1020 30 1080 70 1120 50V520H0V80Z"
                fill="#4f8b84"
              />
              <path
                d="M0 420C140 460 280 390 450 430C620 470 780 400 940 440C1020 460 1080 430 1120 450V520H0V420Z"
                fill="#6aada4"
              />
            </svg>

            {/* Circular campus photos */}
            <div className="absolute left-[4%] top-[8%] h-28 w-28 overflow-hidden rounded-full border-[5px] border-[#f7f0e4] shadow-md sm:h-36 sm:w-36 md:left-[6%] md:top-[10%] md:h-40 md:w-40">
              <Image
                src="/campus/fju/gate-main.jpg"
                alt=""
                fill
                className="object-cover"
                sizes="160px"
                priority
              />
            </div>
            <div className="absolute right-[5%] top-[6%] h-24 w-24 overflow-hidden rounded-full border-[5px] border-[#f7f0e4] shadow-md sm:h-32 sm:w-32 md:right-[8%] md:h-36 md:w-36">
              <Image
                src="/campus/fju/chapel.jpg"
                alt=""
                fill
                className="object-cover"
                sizes="144px"
              />
            </div>
            <div className="absolute bottom-[10%] left-[8%] hidden h-24 w-36 overflow-hidden rounded-[2rem] border-[5px] border-[#f7f0e4] shadow-md sm:block md:left-[12%] md:h-28 md:w-44">
              <Image
                src="/campus/fju/hero-plaza.png"
                alt=""
                fill
                className="object-cover"
                sizes="176px"
              />
            </div>
            <div className="absolute bottom-[12%] right-[6%] h-28 w-28 overflow-hidden rounded-full border-[5px] border-[#f7f0e4] shadow-md sm:h-32 sm:w-32 md:right-[10%] md:h-36 md:w-36">
              <Image
                src="/campus/fju/chapel-interior.jpg"
                alt=""
                fill
                className="object-cover"
                sizes="144px"
              />
            </div>

            {/* Illustration accents */}
            <div className="absolute left-[2%] top-[38%] hidden h-40 w-36 md:block">
              <Image
                src="/brand/hero-bg.png"
                alt=""
                fill
                className="object-contain object-left"
                sizes="144px"
              />
            </div>
            <div className="absolute right-[2%] top-[34%] hidden h-40 w-40 md:block">
              <Image
                src="/illustrations/food.jpg"
                alt=""
                fill
                className="rounded-2xl object-cover opacity-95"
                sizes="160px"
              />
            </div>
            <div className="absolute left-[22%] top-[18%] h-14 w-14 overflow-hidden rounded-xl border-2 border-white/70 bg-white/40 sm:h-16 sm:w-16">
              <Image
                src="/illustrations/learning.jpg"
                alt=""
                fill
                className="object-cover"
                sizes="64px"
              />
            </div>
            <div className="absolute right-[24%] top-[16%] h-12 w-16 overflow-hidden rounded-xl border-2 border-white/70 bg-white/40">
              <Image
                src="/illustrations/life.jpg"
                alt=""
                fill
                className="object-cover"
                sizes="64px"
              />
            </div>

            {/* Center title — original wording */}
            <div className="relative z-10 flex min-h-[420px] flex-col items-center justify-center px-4 text-center sm:min-h-[480px] md:min-h-[520px]">
              <h1 className="font-serif text-[clamp(2.4rem,6vw,4.2rem)] leading-[1.1] text-[#173f3b] drop-shadow-[0_1px_0_rgba(247,240,228,0.35)]">
                {t.heroTitle}
              </h1>
              <div className="mt-4 flex w-full max-w-xs items-center gap-3 sm:max-w-sm">
                <span className="h-px flex-1 bg-[#c45c3e]/80" />
                <p className="shrink-0 text-xs font-medium tracking-[0.22em] text-[#c45c3e] sm:text-sm">
                  {t.heroEn}
                </p>
                <span className="h-px flex-1 bg-[#c45c3e]/80" />
              </div>
              <p className="mt-4 text-sm text-[#f7f0e4]/90">
                {locale === "en" ? university.nameEn : university.nameZh}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Campus life intro strip */}
      <section className="mx-auto max-w-[1120px] px-4 pb-2 md:px-6">
        <div className="mx-auto mb-8 h-px max-w-[1120px] bg-[#c45c3e]/55" />
        <div className="grid items-center gap-6 md:grid-cols-[1.05fr_0.95fr] md:gap-10">
          <div className="relative aspect-[5/3] overflow-hidden rounded-sm">
            <Image
              src="/campus/fju/campus-overview.jpg"
              alt=""
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 560px"
            />
          </div>
          <div>
            <Scribble className="mb-2 h-3 w-16" />
            <h2 className="font-serif text-2xl text-[#173f3b] md:text-3xl">
              {t.lifeTitle}
            </h2>
            <p className="mt-1 text-sm tracking-[0.18em] text-[#c45c3e]">
              {t.lifeEn}
            </p>
            <div className="mt-5 flex items-end gap-4">
              <div className="relative h-36 w-28 rotate-[-4deg] overflow-hidden border-[6px] border-white shadow-md sm:h-40 sm:w-32">
                <Image
                  src="/campus/fju/gate-alt.jpg"
                  alt=""
                  fill
                  className="object-cover"
                  sizes="128px"
                />
              </div>
              <div className="relative h-24 w-28 overflow-hidden rounded-2xl sm:h-28 sm:w-32">
                <Image
                  src="/illustrations/food.jpg"
                  alt=""
                  fill
                  className="object-cover"
                  sizes="128px"
                />
              </div>
            </div>
            {featured ? (
              <div className="mt-6">
                <p className="font-serif text-xl text-[#173f3b]">
                  {featured.brandNameZh || featured.nameZh}
                </p>
                <p className="mt-2 text-sm leading-7 text-[#5c6964]">
                  {featured.summaryZh}
                </p>
                <a
                  href={`#deal-${featured.slug}`}
                  className="mt-3 inline-flex text-sm text-[#c45c3e] underline underline-offset-4"
                >
                  {t.viewDetail}
                </a>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* Filters + deals */}
      <div className="mx-auto max-w-[1120px] px-4 pb-12 pt-8 md:px-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1 text-sm">
            <Link
              href={hrefFor(slug, { q: filters.q })}
              className={`rounded-full px-4 py-1.5 ${
                !filters.category
                  ? "bg-[#c45c3e] text-white"
                  : "text-[#5c6964] hover:text-[#173f3b]"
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
                      ? "bg-[#c45c3e] text-white"
                      : "text-[#5c6964] hover:text-[#173f3b]"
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
          <h2 className="font-serif text-2xl text-[#173f3b]">{t.moreTitle}</h2>
          {items.length ? (
            <ol className="mt-4 divide-y divide-dashed divide-[#e0d3bf]">
              {items.map((item, index) => (
                <li
                  key={item.id}
                  id={`deal-${item.slug}`}
                  className="scroll-mt-28 grid grid-cols-12 gap-4 py-7 md:gap-6"
                >
                  <div className="col-span-12 flex gap-3 sm:col-span-4 md:col-span-3">
                    <span className="mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#c45c3e] text-xs font-medium text-white">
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
                        <h3 className="mt-1 font-serif text-xl text-[#173f3b] md:text-2xl">
                          {item.brandNameZh || item.nameZh}
                        </h3>
                      </div>
                      <p className="font-serif text-2xl text-[#c45c3e] md:text-3xl">
                        {item.discountLabel}
                      </p>
                    </div>
                    <p className="mt-3 text-sm leading-7 text-[#5f5448]">
                      {item.summaryZh}
                    </p>
                    <div className="mt-4 space-y-1 text-sm text-[#6f6254]">
                      {item.eligibilityZh ? (
                        <p>
                          <span className="text-[#173f3b]">{t.eligibility}：</span>
                          {item.eligibilityZh}
                        </p>
                      ) : null}
                      {item.periodNoteZh || item.openHours ? (
                        <p>
                          <span className="text-[#173f3b]">{t.period}：</span>
                          {item.periodNoteZh || item.openHours}
                        </p>
                      ) : null}
                      {item.howToUseZh ? (
                        <p>
                          <span className="text-[#173f3b]">{t.howTo}：</span>
                          {item.howToUseZh}
                        </p>
                      ) : null}
                      {item.sourceUrl ? (
                        <p>
                          <span className="text-[#173f3b]">{t.source}：</span>
                          <a
                            href={item.sourceUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="underline decoration-[#c45c3e] underline-offset-4"
                          >
                            {locale === "en" ? "Open" : "查看"}
                          </a>
                          {item.verifiedAt
                            ? ` · ${t.verified} ${item.verifiedAt}`
                            : ""}
                        </p>
                      ) : null}
                    </div>
                    {item.officialLinks.length ? (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {item.officialLinks.slice(0, 3).map((link) => (
                          <a
                            key={`${link.label}-${link.url}`}
                            href={link.url}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-full border border-[#173f3b]/25 px-3 py-1 text-xs text-[#173f3b] hover:bg-[#173f3b] hover:text-[#f7f0e4]"
                          >
                            {link.label}
                          </a>
                        ))}
                      </div>
                    ) : null}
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
        <div className="mx-auto max-w-[1120px] px-4 py-10 md:px-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="font-serif text-2xl text-[#173f3b]">
              {t.nationalTitle}
            </h2>
            <Link
              href="/offers?source=admin_curated"
              className="text-sm text-[#c45c3e] underline underline-offset-4"
            >
              {t.viewAll}
            </Link>
          </div>
          <ul className="mt-6 grid gap-3 md:grid-cols-2">
            {offers.slice(0, 6).map((offer, index) => (
              <li key={offer.id}>
                <Link
                  href={`/offers/${offer.slug}`}
                  className="flex items-center gap-3 rounded-2xl border border-[#e0d3bf] bg-[#faf6ec] px-3 py-3 hover:border-[#c45c3e]"
                >
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#173f3b] text-[11px] text-[#faf6ec]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0 flex-1 truncate font-serif text-base text-[#173f3b]">
                    {offerTitle(offer, locale)}
                  </span>
                  <span className="shrink-0 font-serif text-lg text-[#c45c3e]">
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
