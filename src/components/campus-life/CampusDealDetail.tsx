"use client";

import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { ImageWithFallback } from "@/components/ui/ImageWithFallback";
import {
  categorySticker,
  isStickerCover,
  resolveDealCover,
  splitDiscountLabel,
} from "@/lib/campus-deal-media";
import { localizeCampusDeal } from "@/lib/i18n/localize";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import type { CampusExploreItem, University } from "@/lib/types";

type CampusDealDetailProps = {
  university: University;
  item: CampusExploreItem;
};

const copy = {
  "zh-TW": {
    crumbCampus: "校園優惠",
    back: "回到列表",
    publicInfo: "公開情報",
    partner: "平台合作",
    eligibility: "適用對象",
    period: "優惠期限",
    howTo: "使用方式",
    address: "地點",
    hours: "時間補充",
    verified: "最後查證日期",
    source: "查看官方來源",
    description: "詳細說明",
    note: "此為公開優惠情報整理，非一定代表 Campus Deal 與該單位有正式合作。",
  },
  en: {
    crumbCampus: "Campus Deals",
    back: "Back to list",
    publicInfo: "Public info",
    partner: "Partner",
    eligibility: "Who can use it",
    period: "Validity",
    howTo: "How to use",
    address: "Location",
    hours: "Hours",
    verified: "Last verified",
    source: "Official source",
    description: "Details",
    note: "This is curated public information and does not always mean Campus Deal has a formal partnership.",
  },
} as const;

export function CampusDealDetail({ university, item }: CampusDealDetailProps) {
  const { locale } = useLocale();
  const t = copy[locale];
  const L = localizeCampusDeal(item, locale);
  const { lead, rest } = splitDiscountLabel(L.discountLabel);
  const cover = resolveDealCover({
    slug: item.slug,
    categorySlug: item.categorySlug,
    coverImageUrl: item.coverImageUrl,
  });
  const uniSlug = university.slug || "fju";

  return (
    <div className="journal-page">
      <div className="mx-auto max-w-[1080px] px-4 py-10 md:px-8 md:py-14">
        <p className="text-sm tracking-wide text-[var(--journal-muted)]">
          <Link href="/campus-life" className="hover:text-[var(--journal-ink)]">
            {t.crumbCampus}
          </Link>
          <span className="mx-2 opacity-40">/</span>
          <Link
            href={`/campus-life/${uniSlug}`}
            className="hover:text-[var(--journal-ink)]"
          >
            {locale === "en" ? university.nameEn : university.nameZh}
          </Link>
          <span className="mx-2 opacity-40">/</span>
          <span className="text-[var(--journal-ink)]">{L.brand || L.name}</span>
        </p>

        <div className="mt-8 grid gap-8 md:grid-cols-[1.05fr_0.95fr] md:gap-10">
          <div className="relative aspect-[5/4] border border-[var(--journal-line)] bg-[#efe9dc] md:aspect-auto md:min-h-[420px]">
            <ImageWithFallback
              src={cover}
              fallbackSrc={categorySticker(item.categorySlug || "life")}
              alt={L.brand || L.name}
              fill
              priority
              className={
                isStickerCover(cover)
                  ? "object-contain p-12 saturate-[0.95]"
                  : "object-cover saturate-[0.9]"
              }
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          </div>

          <div>
            <p className="text-sm tracking-[0.16em] text-[var(--journal-faint)]">
              {item.dealKind === "partner" ? t.partner : t.publicInfo}
            </p>
            <h1 className="mt-3 font-wenkai text-4xl tracking-wide md:text-5xl">
              {L.brand || L.name}
            </h1>
            <div className="mt-6 bg-[var(--journal-butter)] px-4 py-4">
              <p className="magazine-discount text-5xl text-[var(--journal-teal)] md:text-6xl">
                {lead || L.discountLabel}
              </p>
              {rest ? (
                <p className="mt-2 text-base text-[var(--journal-muted)]">
                  {rest}
                </p>
              ) : null}
            </div>
            <p className="mt-6 text-lg leading-relaxed text-[var(--journal-muted)]">
              {L.summary}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-[var(--journal-faint)]">
              {t.note}
            </p>
          </div>
        </div>

        <div className="mt-12 grid gap-px border border-[var(--journal-line-soft)] bg-[var(--journal-line-soft)] md:grid-cols-2">
          {[
            { label: t.eligibility, value: L.eligibility },
            { label: t.period, value: L.period },
            { label: t.howTo, value: L.howToUse },
            { label: t.address, value: L.address },
            { label: t.hours, value: L.openHours },
            {
              label: t.verified,
              value: item.verifiedAt || "—",
            },
          ]
            .filter((row) => row.value)
            .map((row) => (
              <div key={row.label} className="bg-[var(--journal-cream)] p-5 md:p-6">
                <p className="text-sm tracking-[0.14em] text-[var(--journal-faint)]">
                  {row.label}
                </p>
                <p className="mt-2 text-base leading-relaxed text-[var(--journal-ink)] md:text-lg">
                  {row.value}
                </p>
              </div>
            ))}
        </div>

        {L.description ? (
          <section className="mt-12">
            <h2 className="font-wenkai text-2xl tracking-wide md:text-3xl">
              {t.description}
            </h2>
            <div className="mt-4 whitespace-pre-line text-base leading-relaxed text-[var(--journal-muted)] md:text-lg">
              {L.description}
            </div>
          </section>
        ) : null}

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--journal-line-soft)] pt-6">
          <Link
            href={`/campus-life/${uniSlug}`}
            className="text-base tracking-wide text-[var(--journal-teal)] hover:underline"
          >
            ← {t.back}
          </Link>
          {item.sourceUrl ? (
            <a
              href={item.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 border border-[var(--journal-ink)] bg-[var(--journal-mint)] px-4 py-2.5 text-base tracking-wide text-[var(--journal-ink)] transition-colors hover:bg-[var(--journal-butter)]"
            >
              {t.source}
              <ExternalLink className="h-4 w-4" />
            </a>
          ) : null}
        </div>
      </div>
    </div>
  );
}
