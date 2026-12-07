"use client";

import Link from "next/link";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { localizePlace } from "@/lib/i18n/localize";
import type { University } from "@/lib/types";

const copy = {
  "zh-TW": {
    title: "校園優惠",
    lead: "大學生專屬折扣與福利入口。第一階段以輔仁大學為主要經營對象；只收錄可確認的學生優惠，不做觀光導覽。",
    open: "已開放",
    coming: "即將開放",
    comingNote: "尚未開放的學校不會顯示虛構優惠。",
    empty: "尚無已開放學校。",
    status: "Open",
  },
  en: {
    title: "Campus Deals",
    lead: "A student discount and benefits directory. Phase 1 focuses on Fu Jen Catholic University and lists only confirmed student offers.",
    open: "Open now",
    coming: "Coming later",
    comingNote: "Schools that are not open yet do not show invented deals.",
    empty: "No campus is open yet.",
    status: "Open",
  },
} as const;

export function CampusLifeIndex({ universities }: { universities: University[] }) {
  const { locale } = useLocale();
  const t = copy[locale];
  const open = universities.filter((u) => u.exploreOpen);
  const closed = universities.filter((u) => !u.exploreOpen);

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-12 md:px-6 md:py-16">
      <p className="eyebrow text-brand-teal">CAMPUS DEALS</p>
      <h1 className="mt-3 max-w-3xl font-serif text-4xl leading-tight text-brand-ink md:text-5xl">
        {t.title}
      </h1>
      <p className="mt-4 max-w-2xl text-base leading-8 text-brand-muted md:text-lg">
        {t.lead}
      </p>

      <section className="mt-12">
        <h2 className="font-serif text-2xl text-brand-ink md:text-3xl">{t.open}</h2>
        <div className="mt-6 grid grid-cols-12 gap-4">
          {open.map((university) => (
            <Link
              key={university.id}
              href={`/campus-life/${university.slug}`}
              className="col-span-12 border border-brand-deep/15 bg-brand-peach/40 px-5 py-6 transition-colors hover:border-brand-deep sm:col-span-6 lg:col-span-4"
            >
              <p className="text-xs tracking-[0.14em] text-brand-teal uppercase">
                {t.status}
              </p>
              <h3 className="mt-2 font-serif text-2xl text-brand-ink">
                {locale === "en" ? university.nameEn : university.nameZh}
              </h3>
              <p className="mt-2 text-sm text-brand-muted">
                {localizePlace(university.city, locale)}
                {university.areaLabelZh
                  ? ` · ${
                      locale === "en"
                        ? university.areaLabelEn || university.areaLabelZh
                        : university.areaLabelZh
                    }`
                  : ""}
              </p>
            </Link>
          ))}
          {!open.length ? (
            <p className="col-span-12 text-brand-muted">{t.empty}</p>
          ) : null}
        </div>
      </section>

      <section className="mt-14">
        <h2 className="font-serif text-2xl text-brand-ink md:text-3xl">{t.coming}</h2>
        <p className="mt-2 text-sm text-brand-muted">{t.comingNote}</p>
        <div className="mt-6 grid grid-cols-12 gap-3">
          {closed.map((university) => (
            <div
              key={university.id}
              className="col-span-6 border border-brand-deep/10 px-4 py-4 sm:col-span-4 lg:col-span-3"
            >
              <h3 className="font-serif text-lg text-brand-ink">
                {locale === "en" ? university.nameEn : university.nameZh}
              </h3>
              <p className="mt-1 text-xs text-brand-muted">
                {localizePlace(university.city, locale)}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
