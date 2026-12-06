"use client";

import Image from "next/image";
import Link from "next/link";
import { illustrationForCategorySlug } from "@/lib/illustrations";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import type {
  CampusExploreArea,
  CampusExploreItem,
  Offer,
  University,
} from "@/lib/types";

type FjuCampusDealsProps = {
  university: University;
  areas: CampusExploreArea[];
  items: CampusExploreItem[];
  offers: Offer[];
};

const copy = {
  "zh-TW": {
    crumb: "校園優惠",
    mapTitle: "輔大生優惠散步圖",
    mapEn: "FJU Student Deals Map",
    mapLead: "只整理可確認的學生折扣與校園福利。不做觀光導覽。",
    legendTitle: "圖例",
    dealPin: "學生優惠據點",
    areaPin: "生活圈",
    listTitle: "輔大學生優惠",
    listLead: "公開資訊整理。有正式合作才會標示平台合作。",
    nationalTitle: "全國學生優惠",
    viewAll: "查看全部",
    empty: "目前尚無已上架的輔大學生優惠。",
    publicInfo: "公開優惠",
    partner: "平台合作",
    eligibility: "適用",
    period: "期限",
    howTo: "用法",
    source: "來源",
    verified: "查證",
  },
  en: {
    crumb: "Campus Deals",
    mapTitle: "FJU Student Deals Map",
    mapEn: "FJU Student Deals Map",
    mapLead: "Verified student discounts and campus benefits only — not a tour guide.",
    legendTitle: "Legend",
    dealPin: "Student deal",
    areaPin: "Neighborhood",
    listTitle: "FJU student deals",
    listLead: "Curated public info. Partner deals are labeled only when real.",
    nationalTitle: "Nationwide student deals",
    viewAll: "View all",
    empty: "No published FJU student deals yet.",
    publicInfo: "Public info",
    partner: "Partner",
    eligibility: "Who",
    period: "When",
    howTo: "How",
    source: "Source",
    verified: "Verified",
  },
} as const;

const areaTone: Record<string, string> = {
  "main-gate": "bg-[#f3ddd2] text-[#7a3e2e]",
  "lane-514": "bg-[#e8d9a8] text-[#5c4a1e]",
  "arts-gate": "bg-[#d5e6e1] text-[#194b48]",
  "guizi-rd": "bg-[#f0e2d4] text-[#5c4033]",
  "on-campus": "bg-[#dde8c8] text-[#3f4f2a]",
};

const areaPhoto: Record<string, string> = {
  "main-gate": "/campus/fju/gate-main.jpg",
  "lane-514": "/campus/fju/gate-alt.jpg",
  "arts-gate": "/campus/fju/chapel.jpg",
  "guizi-rd": "/campus/fju/campus-night.jpg",
  "on-campus": "/campus/fju/campus-overview.jpg",
};

function offerTitle(offer: Offer, locale: "zh-TW" | "en") {
  return locale === "en" && offer.titleEn ? offer.titleEn : offer.titleZh;
}

export function FjuCampusDeals({
  university,
  areas,
  items,
  offers,
}: FjuCampusDealsProps) {
  const { locale } = useLocale();
  const t = copy[locale];

  return (
    <div className="bg-[#f7f1e4] text-[#3d342c]">
      {/* Soft map board */}
      <section className="border-b border-[#d9cbb6]">
        <div className="mx-auto max-w-[1100px] px-4 py-8 md:px-6 md:py-10">
          <p className="text-sm text-[#7a6f62]">
            <Link href="/campus-life" className="hover:text-[#194b48]">
              {t.crumb}
            </Link>
            <span className="mx-2 opacity-50">/</span>
            {locale === "en" ? university.nameEn : university.nameZh}
          </p>

          <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1fr)_13rem]">
            <div>
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h1 className="font-serif text-3xl leading-tight text-[#194b48] md:text-4xl">
                    {t.mapTitle}
                  </h1>
                  <p className="mt-1 font-display text-lg italic text-[#c45c3e]">
                    {t.mapEn}
                  </p>
                </div>
                <p className="max-w-sm text-sm leading-6 text-[#6f6558]">
                  {t.mapLead}
                </p>
              </div>

              <div className="relative mt-6 overflow-hidden border border-[#e0d3bf] bg-[#efe6d4]">
                <div
                  className="absolute inset-0 opacity-40"
                  style={{
                    backgroundImage:
                      "linear-gradient(#e4d7c0 1px, transparent 1px), linear-gradient(90deg, #e4d7c0 1px, transparent 1px)",
                    backgroundSize: "48px 48px",
                  }}
                />
                <div className="relative grid gap-3 p-4 sm:grid-cols-2 md:grid-cols-3 md:p-5">
                  {areas.map((area, index) => {
                    const dealsHere = items.filter(
                      (item) => item.areaSlug === area.slug,
                    );
                    return (
                      <div
                        key={area.id}
                        className="relative min-h-[9.5rem] border border-[#e7dcc8] bg-[#faf6ec]/80 p-3"
                      >
                        <span
                          className={`inline-flex px-2 py-0.5 text-[11px] ${
                            areaTone[area.slug] || "bg-[#d5e6e1] text-[#194b48]"
                          }`}
                        >
                          {locale === "en" ? area.nameEn || area.nameZh : area.nameZh}
                        </span>
                        <div className="relative mt-3 aspect-[4/3] overflow-hidden bg-[#e8dfcf]">
                          <Image
                            src={areaPhoto[area.slug] || "/campus/fju/gate.jpg"}
                            alt=""
                            fill
                            className="object-cover opacity-90"
                            sizes="220px"
                          />
                        </div>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {dealsHere.length ? (
                            dealsHere.map((deal) => {
                              const n =
                                items.findIndex((item) => item.id === deal.id) +
                                1;
                              return (
                                <a
                                  key={deal.id}
                                  href={`#deal-${deal.slug}`}
                                  className="inline-flex h-6 min-w-6 items-center justify-center bg-[#c45c3e] px-1.5 text-xs font-medium text-white"
                                  title={deal.brandNameZh || deal.nameZh}
                                >
                                  {String(n).padStart(2, "0")}
                                </a>
                              );
                            })
                          ) : (
                            <span className="text-[11px] text-[#9a8f80]">
                              {locale === "en" ? "No deal yet" : "尚無優惠據點"}
                            </span>
                          )}
                        </div>
                        <span className="absolute right-2 top-2 font-display text-sm text-[#c4b59d]">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <aside className="border border-[#e0d3bf] bg-[#f3eee2] px-4 py-5">
              <p className="font-serif text-lg text-[#194b48]">{t.legendTitle}</p>
              <ul className="mt-4 space-y-3 text-sm text-[#5f564b]">
                <li className="flex items-center gap-2">
                  <span className="inline-flex h-6 w-6 items-center justify-center bg-[#c45c3e] text-[10px] text-white">
                    01
                  </span>
                  {t.dealPin}
                </li>
                <li className="flex items-center gap-2">
                  <span className="inline-block h-3 w-3 bg-[#d5e6e1]" />
                  {t.areaPin}
                </li>
              </ul>
              <div className="relative mt-6 aspect-[3/4] w-full max-w-[9rem] overflow-hidden">
                <Image
                  src="/illustrations/life.jpg"
                  alt=""
                  fill
                  className="object-cover"
                  sizes="144px"
                />
              </div>
              <p className="mt-3 font-display text-sm italic text-[#c45c3e]">
                Campus Deal
              </p>
            </aside>
          </div>
        </div>
      </section>

      {/* Numbered deal cards — Moji-style list */}
      <section className="mx-auto max-w-[1100px] px-4 py-10 md:px-6 md:py-12">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#d9cbb6] pb-4">
          <div>
            <h2 className="font-serif text-2xl text-[#194b48] md:text-3xl">
              {t.listTitle}
            </h2>
            <p className="mt-1 text-sm text-[#6f6558]">{t.listLead}</p>
          </div>
          <p className="font-display text-sm text-[#c45c3e]">
            {items.length
              ? locale === "en"
                ? `${items.length} deals`
                : `${items.length} 則`
              : null}
          </p>
        </div>

        {items.length ? (
          <ol className="mt-2 divide-y divide-[#e0d3bf]">
            {items.map((item, index) => {
              const n = String(index + 1).padStart(2, "0");
              return (
                <li
                  key={item.id}
                  id={`deal-${item.slug}`}
                  className="scroll-mt-24 grid grid-cols-12 gap-4 py-7 md:gap-6"
                >
                  <div className="col-span-12 flex items-start gap-3 sm:col-span-4 md:col-span-3">
                    <span className="mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#c45c3e] text-xs font-medium text-white">
                      {n}
                    </span>
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#e8dfcf]">
                      <Image
                        src={
                          item.coverImageUrl ||
                          illustrationForCategorySlug("life")
                        }
                        alt={item.brandNameZh || item.nameZh}
                        fill
                        className="object-cover"
                        sizes="240px"
                      />
                    </div>
                  </div>

                  <div className="col-span-12 sm:col-span-8 md:col-span-9">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[11px] tracking-[0.14em] text-[#8a7f70] uppercase">
                          {item.dealKind === "partner"
                            ? t.partner
                            : t.publicInfo}
                          {item.areaNameZh ? ` · ${item.areaNameZh}` : ""}
                        </p>
                        <h3 className="mt-1 font-serif text-xl text-[#194b48] md:text-2xl">
                          {item.brandNameZh || item.nameZh}
                        </h3>
                      </div>
                      <p className="font-serif text-2xl leading-none text-[#c45c3e] md:text-3xl">
                        {item.discountLabel}
                      </p>
                    </div>

                    <p className="mt-3 max-w-3xl text-sm leading-7 text-[#5f564b]">
                      {item.summaryZh}
                    </p>

                    <div className="mt-4 grid gap-2 text-sm text-[#6f6558] md:grid-cols-2">
                      {item.eligibilityZh ? (
                        <p>
                          <span className="text-[#194b48]">{t.eligibility}：</span>
                          {item.eligibilityZh}
                        </p>
                      ) : null}
                      {item.periodNoteZh || item.openHours ? (
                        <p>
                          <span className="text-[#194b48]">{t.period}：</span>
                          {item.periodNoteZh || item.openHours}
                        </p>
                      ) : null}
                      {item.howToUseZh ? (
                        <p className="md:col-span-2">
                          <span className="text-[#194b48]">{t.howTo}：</span>
                          {item.howToUseZh}
                        </p>
                      ) : null}
                      {item.sourceUrl ? (
                        <p className="md:col-span-2">
                          <span className="text-[#194b48]">{t.source}：</span>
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
                        {item.officialLinks.slice(0, 4).map((link) => (
                          <a
                            key={`${link.label}-${link.url}`}
                            href={link.url}
                            target="_blank"
                            rel="noreferrer"
                            className="border border-[#194b48] px-2.5 py-1 text-xs text-[#194b48] hover:bg-[#194b48] hover:text-[#faf7ed]"
                          >
                            {link.label}
                          </a>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ol>
        ) : (
          <p className="mt-8 text-[#6f6558]">{t.empty}</p>
        )}
      </section>

      {/* Nationwide — soft strip */}
      <section className="border-t border-[#d9cbb6] bg-[#efe6d4]">
        <div className="mx-auto max-w-[1100px] px-4 py-9 md:px-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="font-serif text-2xl text-[#194b48]">
              {t.nationalTitle}
            </h2>
            <Link
              href="/offers?source=admin_curated"
              className="text-sm text-[#c45c3e] underline underline-offset-4"
            >
              {t.viewAll}
            </Link>
          </div>
          <ul className="mt-5 grid gap-3 md:grid-cols-2">
            {offers.slice(0, 6).map((offer, index) => (
              <li key={offer.id}>
                <Link
                  href={`/offers/${offer.slug}`}
                  className="flex items-center gap-3 border border-[#e0d3bf] bg-[#faf6ec] px-3 py-3 hover:border-[#194b48]"
                >
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#194b48] text-[11px] text-[#faf7ed]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-serif text-base text-[#194b48]">
                      {offerTitle(offer, locale)}
                    </span>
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
