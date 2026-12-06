"use client";

import Image from "next/image";
import Link from "next/link";
import { illustrationForCategorySlug } from "@/lib/illustrations";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import type { CampusExploreItem, Offer, University } from "@/lib/types";

type FjuCampusDealsProps = {
  university: University;
  items: CampusExploreItem[];
  offers: Offer[];
};

const copy = {
  "zh-TW": {
    crumb: "校園優惠",
    heroTitle: "輔大學生優惠",
    heroEn: "FJU Student Deals",
    heroLead: "只收錄可確認的學生折扣與校園福利。",
    listTitle: "精選學生優惠",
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
    photoCredit: "Photo by Chen Liang-Dao",
  },
  en: {
    crumb: "Campus Deals",
    heroTitle: "FJU Student Deals",
    heroEn: "FJU Student Deals",
    heroLead: "Verified student discounts and campus benefits only.",
    listTitle: "Featured student deals",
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
    photoCredit: "Photo by Chen Liang-Dao",
  },
} as const;

function offerTitle(offer: Offer, locale: "zh-TW" | "en") {
  return locale === "en" && offer.titleEn ? offer.titleEn : offer.titleZh;
}

export function FjuCampusDeals({
  university,
  items,
  offers,
}: FjuCampusDealsProps) {
  const { locale } = useLocale();
  const t = copy[locale];

  return (
    <div className="bg-[#f6efe3] text-[#4a3f35]">
      {/* Hero — plaza photo + warm cream panel */}
      <section className="border-b border-[#e2d4bf]">
        <div className="mx-auto grid max-w-[1100px] lg:grid-cols-[1.15fr_0.85fr]">
          <div className="relative min-h-[220px] sm:min-h-[280px] lg:min-h-[340px]">
            <Image
              src="/campus/fju/hero-plaza.png"
              alt={
                locale === "en"
                  ? "Fu Jen Catholic University campus plaza"
                  : "輔仁大學校園廣場"
              }
              fill
              priority
              className="object-cover object-[50%_40%]"
              sizes="(max-width: 1024px) 100vw, 60vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#f6efe3] via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:via-transparent lg:to-[#f6efe3]/90" />
            <p className="absolute bottom-3 left-4 text-[11px] text-white/90 drop-shadow">
              {t.photoCredit}
            </p>
          </div>

          <div className="flex flex-col justify-center px-5 py-8 sm:px-8 lg:py-10">
            <p className="text-sm text-[#8a7b6a]">
              <Link href="/campus-life" className="hover:text-[#3f7a72]">
                {t.crumb}
              </Link>
              <span className="mx-2 opacity-40">/</span>
              {locale === "en" ? university.nameEn : university.nameZh}
            </p>
            <h1 className="mt-4 font-serif text-3xl leading-tight text-[#2f5f58] md:text-4xl">
              {t.heroTitle}
            </h1>
            <p className="mt-1 font-display text-xl italic text-[#c45c3e]">
              {t.heroEn}
            </p>
            <p className="mt-4 max-w-md text-sm leading-7 text-[#6f6254]">
              {t.heroLead}
            </p>
            <div className="mt-6 flex items-center gap-3">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#c45c3e] text-xs font-medium text-white">
                {String(items.length).padStart(2, "0")}
              </span>
              <span className="text-sm text-[#6f6254]">
                {locale === "en" ? "published deals" : "則已上架學生優惠"}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Numbered deals */}
      <section className="mx-auto max-w-[1100px] px-4 py-10 md:px-6 md:py-12">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#e2d4bf] pb-4">
          <div>
            <h2 className="font-serif text-2xl text-[#2f5f58] md:text-3xl">
              {t.listTitle}
            </h2>
            <p className="mt-1 text-sm text-[#6f6254]">{t.listLead}</p>
          </div>
          <div className="relative hidden h-12 w-12 sm:block">
            <Image
              src="/illustrations/food.jpg"
              alt=""
              fill
              className="object-cover"
              sizes="48px"
            />
          </div>
        </div>

        {items.length ? (
          <ol className="mt-1 divide-y divide-[#e5d8c4]">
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
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#eadfce]">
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
                        <p className="text-[11px] tracking-[0.14em] text-[#9a8a78] uppercase">
                          {item.dealKind === "partner"
                            ? t.partner
                            : t.publicInfo}
                        </p>
                        <h3 className="mt-1 font-serif text-xl text-[#2f5f58] md:text-2xl">
                          {item.brandNameZh || item.nameZh}
                        </h3>
                      </div>
                      <p className="font-serif text-2xl leading-none text-[#c45c3e] md:text-3xl">
                        {item.discountLabel}
                      </p>
                    </div>

                    <p className="mt-3 max-w-3xl text-sm leading-7 text-[#5f5448]">
                      {item.summaryZh}
                    </p>

                    <div className="mt-4 space-y-1.5 text-sm text-[#6f6254]">
                      {item.eligibilityZh ? (
                        <p>
                          <span className="text-[#2f5f58]">{t.eligibility}：</span>
                          {item.eligibilityZh}
                        </p>
                      ) : null}
                      {item.periodNoteZh || item.openHours ? (
                        <p>
                          <span className="text-[#2f5f58]">{t.period}：</span>
                          {item.periodNoteZh || item.openHours}
                        </p>
                      ) : null}
                      {item.howToUseZh ? (
                        <p>
                          <span className="text-[#2f5f58]">{t.howTo}：</span>
                          {item.howToUseZh}
                        </p>
                      ) : null}
                      {item.sourceUrl ? (
                        <p>
                          <span className="text-[#2f5f58]">{t.source}：</span>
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
                            className="border border-[#3f7a72] px-2.5 py-1 text-xs text-[#3f7a72] hover:bg-[#3f7a72] hover:text-[#f6efe3]"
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
          <p className="mt-8 text-[#6f6254]">{t.empty}</p>
        )}
      </section>

      {/* Nationwide */}
      <section className="border-t border-[#e2d4bf] bg-[#efe4d2]">
        <div className="mx-auto max-w-[1100px] px-4 py-9 md:px-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="font-serif text-2xl text-[#2f5f58]">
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
                  className="flex items-center gap-3 border border-[#e2d4bf] bg-[#faf6ec] px-3 py-3 hover:border-[#3f7a72]"
                >
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#3f7a72] text-[11px] text-[#faf6ec]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0 flex-1 truncate font-serif text-base text-[#2f5f58]">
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
