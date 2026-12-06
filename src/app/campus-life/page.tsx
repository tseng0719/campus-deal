"use client";

import { SectionHeading } from "@/components/ui/SectionHeading";
import { campusStories } from "@/data/mock";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { localizeStory } from "@/lib/i18n/localize";
import { formatDate } from "@/lib/utils";

const toneBg = {
  mint: "bg-[#D9E8E4]",
  peach: "bg-[#F4DED2]",
  butter: "bg-[#F7E9B8]",
  teal: "bg-[#C9DED9]",
} as const;

export default function CampusLifePage() {
  const { locale, t } = useLocale();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:px-6 md:py-16">
      <SectionHeading
        eyebrow="CAMPUS LIFE"
        title={t.campusLife}
        description={t.campusLifeDesc}
      />

      <div className="mb-12 grid gap-6 border-y border-brand-deep/10 py-10 md:grid-cols-[1.2fr_0.8fr]">
        <div>
          <p className="font-serif text-base tracking-[0.16em] text-brand-apricot">
            {t.campusFeature}
          </p>
          <h2 className="mt-3 font-serif text-3xl leading-snug text-brand-deep md:text-4xl">
            {t.campusFeatureTitle}
          </h2>
          <p className="mt-4 max-w-xl text-base leading-7 text-brand-deep/70 md:text-lg">
            {t.campusFeatureDesc}
          </p>
        </div>
        <div className="bg-brand-mint/40 p-6 md:p-8">
          <p className="font-serif text-xl text-brand-deep">{t.campusSubmit}</p>
          <p className="mt-3 text-base leading-7 text-brand-deep/70">
            {t.campusSubmitDesc}
          </p>
        </div>
      </div>

      <div className="grid gap-8 md:grid-cols-2">
        {campusStories.map((story, index) => {
          const localized = localizeStory(story, locale);
          return (
            <article
              key={story.id}
              className={`p-7 md:p-8 ${toneBg[story.tone]} ${
                index === 0 ? "md:col-span-2 md:grid md:grid-cols-2 md:gap-8" : ""
              }`}
            >
              <div>
                <p className="text-sm tracking-[0.14em] text-brand-deep/55">
                  {story.campus} · {formatDate(story.publishedAt)}
                </p>
                <h3 className="mt-3 font-serif text-2xl leading-snug text-brand-deep">
                  {localized.title}
                </h3>
              </div>
              <div className={index === 0 ? "md:self-end" : "mt-4"}>
                <p className="text-base leading-7 text-brand-deep/75">
                  {localized.excerpt}
                </p>
                <p className="mt-5 text-base text-brand-deep/60">— {story.author}</p>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
