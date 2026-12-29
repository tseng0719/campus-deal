"use client";

import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { ImageWithFallback } from "@/components/ui/ImageWithFallback";
import {
  coverObjectPosition,
  isContainedCover,
  resolveDealCover,
  splitDiscountLabel,
} from "@/lib/campus-deal-media";
import { illustrationForCategorySlug } from "@/lib/illustrations";
import {
  ExpiryReportForm,
  FavoriteButton,
} from "@/components/campus-life/LibraryStudentActions";
import { CampusMap } from "@/components/ui/CampusMap";
import { mapsUrl, mapTargetFor } from "@/lib/campus-explore-utils";
import { localizeCampusDeal } from "@/lib/i18n/localize";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { presentText } from "@/lib/i18n/to-english";
import type { CampusExploreItem, University } from "@/lib/types";

type CampusDealDetailProps = {
  university: University;
  item: CampusExploreItem;
  canParticipate?: boolean;
  favorited?: boolean;
};

const copy = {
  "zh-TW": {
    crumbCampus: "校園優惠",
    back: "回到列表",
    publicInfo: "公開情報",
    partner: "平台合作",
    eligibility: "適用對象",
    conditions: "使用條件",
    period: "優惠期限",
    howTo: "使用方式",
    sourceKind: "資訊來源",
    resourceStatus: "有效狀態",
    address: "地點",
    hours: "時間補充",
    verified: "最後查證日期",
    source: "查看官方來源",
    description: "詳細說明",
    mapTitle: "地圖位置",
    mapPinned: "標示位置為管理員定位座標。",
    mapSearched: "依地點名稱／地址在 Google 地圖搜尋，實際位置以現場與官方公告為準。",
    note: "此為公開優惠情報整理，非一定代表 Campus Deal 與該單位有正式合作。",
  },
  en: {
    crumbCampus: "Campus Deals",
    back: "Back to list",
    publicInfo: "Public info",
    partner: "Partner",
    eligibility: "Who can use it",
    conditions: "Conditions",
    period: "Validity",
    howTo: "How to use",
    sourceKind: "Source type",
    resourceStatus: "Status",
    address: "Location",
    hours: "Hours",
    verified: "Last verified",
    source: "Official source",
    description: "Details",
    mapTitle: "Map",
    mapPinned: "Pin set by an administrator.",
    mapSearched: "Searched on Google Maps by place name / address. Confirm on site or with official notices.",
    note: "This is curated public information and does not always mean Campus Deal has a formal partnership.",
  },
} as const;

export function CampusDealDetail({
  university,
  item,
  canParticipate = false,
  favorited = false,
}: CampusDealDetailProps) {
  const { locale } = useLocale();
  const t = copy[locale];
  const L = localizeCampusDeal(item, locale);
  const { lead, rest } = splitDiscountLabel(L.discountLabel);
  const libraryRecord =
    item.sourceKind === "official_library" ||
    item.sourceKind === "student_submission";
  const title = libraryRecord ? L.name : L.brand || L.name;
  const otherName = locale === "en" ? "" : item.nameEn;
  const topic = presentText(locale, item.subcategoryNameZh, item.subcategoryNameEn);
  const cover = resolveDealCover({
    slug: item.slug,
    categorySlug: item.categorySlug,
    coverImageUrl: item.coverImageUrl,
    nameZh: item.nameZh,
    summaryZh: item.summaryZh,
  });
  const uniSlug = university.slug || "fju";
  const mapTarget = mapTargetFor(item);

  return (
    <div className="journal-page">
      <div className="mx-auto max-w-[1080px] px-4 py-10 md:px-8 md:py-14">
        <p className="text-sm tracking-wide text-brand-muted">
          <Link href="/campus-life" className="font-semibold text-brand-teal hover:underline">
            {t.crumbCampus}
          </Link>
          <span className="mx-2">/</span>
          <Link
            href={`/campus-life/${uniSlug}`}
            className="font-semibold text-brand-teal hover:underline"
          >
            {presentText(locale, university.nameZh, university.nameEn)}
          </Link>
          <span className="mx-2">/</span>
          <span className="text-brand-ink">{title}</span>
        </p>

        <div className="mt-8 grid gap-6 md:grid-cols-[1.05fr_0.95fr] md:gap-8">
          <div className="relative aspect-[5/4] overflow-hidden organic-arch bg-brand-surface md:aspect-auto md:min-h-[420px]">
            <ImageWithFallback
              src={cover}
              fallbackSrc={illustrationForCategorySlug(item.categorySlug || "life")}
              alt={title}
              fill
              preload
              className={
                isContainedCover(cover)
                  ? "object-contain p-10"
                  : `object-cover ${coverObjectPosition(cover)}`
              }
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          </div>

          <div className="md:pl-2">
            <div className="flex flex-wrap gap-2">
              {topic ? (
                <p className="page-chip bg-brand-mint text-brand-deep">{topic}</p>
              ) : null}
              <p className="page-chip bg-brand-butter text-brand-deep">
                {item.dealKind === "partner" ? t.partner : t.publicInfo}
              </p>
            </div>
            <h1 className="mt-4 font-wenkai text-4xl tracking-wide md:text-5xl">
              {title}
            </h1>
            {libraryRecord && otherName && otherName !== title ? (
              <p className="mt-2 text-base tracking-wide text-brand-muted">
                {otherName}
              </p>
            ) : null}
            <div className="mt-6 rounded-[1.75rem] bg-brand-butter/70 px-5 py-4 text-brand-deep">
              <p className="magazine-discount text-5xl md:text-6xl">
                {lead || L.discountLabel}
              </p>
              {rest ? (
                <p className="mt-2 text-base text-brand-deep/80">
                  {rest}
                </p>
              ) : null}
            </div>
            <p className="mt-6 text-lg leading-relaxed text-brand-muted">
              {L.summary}
            </p>
            <p className="status-banner mt-4 text-sm leading-relaxed">
              {t.note}
            </p>
          </div>
        </div>

        <div className="mt-10 divide-y divide-brand-deep/8">
          {[
            { label: t.eligibility, value: L.eligibility },
            { label: t.conditions, value: L.conditions },
            { label: t.period, value: L.period },
            { label: t.howTo, value: L.howToUse },
            {
              label: t.sourceKind,
              value:
                item.sourceKind === "student_submission"
                  ? locale === "en"
                    ? "Student submission, reviewed by admin"
                    : "學生投稿，管理員已審核"
                  : item.sourceKind === "admin_curated"
                    ? locale === "en"
                      ? "Curated by admin"
                      : "管理員整理"
                    : locale === "en"
                      ? "Official library information"
                      : "圖書館官方資訊",
            },
            {
              label: t.resourceStatus,
              value:
                item.resourceStatus === "limited"
                  ? locale === "en"
                    ? "Active, limited license"
                    : "有效，授權範圍有限"
                  : item.resourceStatus === "expired"
                    ? locale === "en"
                      ? "Expired or discontinued"
                      : "已過期或停訂"
                    : item.resourceStatus === "unverified"
                      ? locale === "en"
                        ? "Not yet rechecked"
                        : "尚未複核"
                      : locale === "en"
                        ? "Active"
                        : "有效",
            },
            { label: t.address, value: L.address },
            { label: t.hours, value: L.openHours },
            {
              label: t.verified,
              value: item.verifiedAt || "—",
            },
          ]
            .filter((row) => row.value)
            .map((row) => (
              <div key={row.label} className="py-5">
                <p className="text-sm font-semibold tracking-[0.14em] text-brand-teal">
                  {row.label}
                </p>
                <p className="mt-2 text-base leading-relaxed text-brand-ink md:text-lg">
                  {row.value}
                </p>
              </div>
            ))}
        </div>

        {mapTarget ? (
          <section className="mt-10" aria-label={t.mapTitle}>
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h2 className="font-wenkai text-2xl tracking-wide md:text-3xl">
                {t.mapTitle}
              </h2>
              <a
                href={mapsUrl(item, locale)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-sm font-semibold text-brand-teal underline underline-offset-4"
              >
                {locale === "en" ? "Open in Google Maps" : "在 Google 地圖開啟"}
                <ExternalLink className="h-3.5 w-3.5" aria-hidden />
              </a>
            </div>
            {L.address ? (
              <p className="mt-2 text-base text-brand-muted">
                {L.address}
              </p>
            ) : null}
            <div className="mt-4 overflow-hidden">
              <CampusMap
                target={mapTarget}
                title={`${t.mapTitle}${locale === "en" ? ": " : "："}${title}`}
                className="h-[280px] md:h-[380px]"
              />
            </div>
            <p className="mt-2 text-xs text-brand-muted">
              {mapTarget.kind === "coords" ? t.mapPinned : t.mapSearched}
            </p>
          </section>
        ) : null}

        {L.description ? (
          <section className="mt-10">
            <h2 className="font-wenkai text-2xl tracking-wide md:text-3xl">
              {t.description}
            </h2>
            <div className="mt-4 whitespace-pre-line text-base leading-relaxed text-brand-muted md:text-lg">
              {L.description}
            </div>
          </section>
        ) : null}

        {canParticipate ? (
          <section className="mt-10 border-t border-brand-deep/8 pt-6">
            <FavoriteButton itemId={item.id} initialFavorited={favorited} />
            <ExpiryReportForm itemId={item.id} />
          </section>
        ) : (
          <p className="mt-8 text-sm text-brand-muted">
            {locale === "en"
              ? "Anyone can read this page. Students can save it or report an expired license after signing in. The library system, not Campus Deal, checks access."
              : "所有人可直接閱讀。學生登入後可收藏或回報過期。實際使用授權時，由圖書館系統認證，不需在此驗證學生身分。"}
          </p>
        )}

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
          <Link
            href={`/campus-life/${uniSlug}`}
            className="rounded-full bg-brand-deep px-5 py-2.5 text-base font-semibold tracking-wide text-brand-cream hover:bg-brand-teal"
          >
            ← {t.back}
          </Link>
          {item.sourceUrl ? (
            <a
              href={item.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-brand-coral px-5 py-2.5 text-base font-semibold tracking-wide text-white hover:brightness-95"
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
