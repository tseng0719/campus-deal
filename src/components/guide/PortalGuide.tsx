"use client";

import Image from "next/image";
import Link from "next/link";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { portalGuides, type GuideRole, type Mock, type Text, type Tone } from "@/lib/portal-guides";
import { cn } from "@/lib/utils";

const tones: Record<Tone, string> = {
  ok: "bg-brand-sage/35 text-brand-deep",
  wait: "bg-brand-butter/70 text-brand-deep",
  bad: "bg-brand-peach/60 text-brand-deep",
  idle: "bg-brand-deep/10 text-brand-muted",
};

const panels = ["bg-brand-mint/40", "bg-brand-butter/40", "bg-brand-peach/30", "bg-brand-sage/25", "bg-brand-mint/30"];

type T = (text: Text) => string;

function MockButton({ children, secondary }: { children: string; secondary?: boolean }) {
  return (
    <span
      className={cn(
        "relative inline-flex rounded-full px-3 py-1.5 text-xs font-medium",
        secondary ? "bg-brand-sage/25 text-brand-deep" : "bg-brand-deep text-brand-cream ring-2 ring-brand-coral ring-offset-2 ring-offset-white",
      )}
    >
      {children}
    </span>
  );
}

function MockScreen({ mock, t }: { mock: Mock; t: T }) {
  if (mock.kind === "offer") {
    return (
      <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
        <div className="relative h-28">
          <Image src={mock.image} alt="" fill sizes="280px" className="object-cover" />
          <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[11px] text-brand-deep">{t(mock.tag)}</span>
        </div>
        <div className="space-y-2 p-3">
          <p className="font-serif text-base text-brand-deep">{t(mock.title)}</p>
          <p className="text-sm font-semibold text-brand-coral">{t(mock.price)}</p>
          <MockButton>{t(mock.button)}</MockButton>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm">
      <p className="font-serif text-base text-brand-deep">{t(mock.title)}</p>
      {mock.kind === "form" ? (
        <div className="mt-3 space-y-2">
          {mock.fields.map(([label, value]) => (
            <div key={label[0]}>
              <p className="text-[11px] text-brand-muted">{t(label)}</p>
              <p className="mt-0.5 truncate border-b border-brand-deep/20 pb-1 text-xs text-brand-ink">{t(value)}</p>
            </div>
          ))}
          <div className="flex flex-wrap gap-2 pt-2">
            <MockButton>{t(mock.button)}</MockButton>
            {mock.secondary ? <MockButton secondary>{t(mock.secondary)}</MockButton> : null}
          </div>
        </div>
      ) : null}
      {mock.kind === "coupon" ? (
        <div className="mt-3 rounded-xl border-2 border-dashed border-brand-coral/50 bg-brand-butter/30 p-3 text-center">
          <p className="font-mono text-lg font-semibold tracking-[0.18em] text-brand-deep">{mock.code}</p>
          <p className="mt-1 text-[11px] text-brand-muted">{t(mock.note)}</p>
        </div>
      ) : null}
      {mock.kind === "review" ? (
        <div className="mt-2 space-y-2">
          <p className="text-xs text-brand-muted">{t(mock.detail)}</p>
          {mock.image ? (
            <div className="relative h-20 rounded-lg bg-brand-surface">
              <Image src={mock.image} alt="" fill sizes="120px" className="object-contain p-2" />
            </div>
          ) : null}
          <div className="flex flex-wrap gap-2 pt-1">
            <MockButton>{t(mock.approve)}</MockButton>
            <span className="inline-flex rounded-full border border-brand-coral/60 px-3 py-1.5 text-xs text-brand-coral">{t(mock.reject)}</span>
          </div>
        </div>
      ) : null}
      {mock.kind === "chart" ? (
        <div className="mt-3">
          <div className="flex flex-wrap gap-1.5">
            {mock.filters.map((filter) => (
              <span key={filter[0]} className="rounded-full border border-brand-deep/20 px-2 py-0.5 text-[11px] text-brand-deep">
                {t(filter)} ▾
              </span>
            ))}
          </div>
          <div className="mt-4 flex h-24 items-end gap-2 border-b border-brand-deep/15">
            {[38, 55, 46, 72, 64, 90].map((height, index) => (
              <div key={index} className="flex h-full flex-1 items-end gap-0.5">
                <span className="flex-1 rounded-t bg-brand-teal/70" style={{ height: `${height}%` }} />
                <span className="flex-1 rounded-t bg-brand-coral/70" style={{ height: `${height * 0.6}%` }} />
              </div>
            ))}
          </div>
        </div>
      ) : null}
      {mock.kind === "list" ? (
        <ul className="mt-2 divide-y divide-brand-deep/10">
          {mock.rows.map(([label, status, tone]) => (
            <li key={label[0]} className="flex items-center justify-between gap-2 py-2 text-xs text-brand-ink">
              <span className="min-w-0 truncate">{t(label)}</span>
              <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-[11px]", tones[tone])}>{t(status)}</span>
            </li>
          ))}
        </ul>
      ) : null}
      {mock.kind === "choices" ? (
        <div className="mt-3 space-y-2">
          {mock.options.map(([label, detail], index) => (
            <div key={label[0]} className={cn("rounded-lg border p-2.5", index === 0 ? "border-brand-deep bg-brand-sage/20" : "border-brand-deep/15")}>
              <p className="flex items-center gap-2 text-xs font-semibold text-brand-deep">
                <span className={cn("size-3 rounded-full border", index === 0 ? "border-brand-deep bg-brand-deep" : "border-brand-deep/40")} />
                {t(label)}
              </p>
              <p className="mt-1 text-[11px] leading-4 text-brand-muted">{t(detail)}</p>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function PortalGuideView({ role }: { role: GuideRole }) {
  const { locale } = useLocale();
  const en = locale === "en";
  const t: T = (text) => text[en ? 1 : 0];
  const guide = portalGuides[role];

  return (
    <div className="space-y-10">
      <header className="relative overflow-hidden rounded-[2rem] bg-brand-butter/45 px-6 py-7 md:px-8">
        <div className="grid items-center gap-4 sm:grid-cols-[minmax(0,1fr)_9rem]">
          <div>
            <p className="text-sm font-semibold tracking-[0.14em] text-brand-teal">{en ? "HOW TO USE" : "使用說明"}</p>
            <h1 className="mt-2 font-serif text-3xl text-brand-deep md:text-4xl">{t(guide.title)}</h1>
            <p className="mt-3 max-w-xl text-base leading-7 text-brand-deep/80">{t(guide.intro)}</p>
          </div>
          <div className="relative mx-auto h-28 w-28 sm:h-36 sm:w-36">
            <Image src={guide.hero} alt="" fill preload sizes="144px" className="object-contain" />
          </div>
        </div>
        <ol className="mt-6 grid grid-cols-2 gap-2 lg:grid-cols-4" aria-label={en ? "Overview" : "流程總覽"}>
          {guide.flow.map((item, index) => (
            <li key={item[0]} className="flex items-center gap-2 rounded-2xl bg-white/80 px-3 py-2.5 text-sm font-medium text-brand-deep">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-deep text-xs text-brand-cream">{index + 1}</span>
              {t(item)}
            </li>
          ))}
        </ol>
      </header>

      <nav aria-label={en ? "Guide contents" : "說明目錄"} className="flex flex-wrap gap-2">
        {guide.steps.map((step, index) => (
          <a
            key={step.id}
            href={`#${step.id}`}
            className="rounded-full border border-brand-deep/15 px-3 py-1.5 text-sm text-brand-deep hover:bg-brand-sage/20"
          >
            {index + 1}. {t(step.title)}
          </a>
        ))}
        <a href="#faq" className="rounded-full border border-brand-deep/15 px-3 py-1.5 text-sm text-brand-deep hover:bg-brand-sage/20">
          {en ? "FAQ" : "常見問題"}
        </a>
      </nav>

      <ol className="space-y-6">
        {guide.steps.map((step, index) => (
          <li
            key={step.id}
            id={step.id}
            className="grid scroll-mt-24 overflow-hidden rounded-[1.75rem] border border-brand-deep/10 bg-brand-surface/60 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]"
          >
            <figure className={cn("relative flex items-center justify-center px-6 pb-8 pt-10", panels[index % panels.length])}>
              <div className="w-full max-w-[17rem]" aria-hidden>
                <MockScreen mock={step.mock} t={t} />
              </div>
              <span className="absolute -bottom-0 right-2 size-16 rotate-6" aria-hidden>
                <Image src={step.art} alt="" fill sizes="64px" className="object-contain" />
              </span>
              <figcaption className="absolute left-4 top-3 text-xs font-medium text-brand-deep/70">
                {en ? "Example screen" : "畫面示意"}
              </figcaption>
            </figure>
            <div className="p-6">
              <p className="text-sm font-semibold text-brand-teal">{en ? `Step ${index + 1}` : `步驟 ${index + 1}`}</p>
              <h2 className="mt-1 font-serif text-2xl text-brand-deep">{t(step.title)}</h2>
              <p className="mt-2 text-sm leading-6 text-brand-muted">{t(step.summary)}</p>
              <ol className="mt-4 space-y-3">
                {step.actions.map((action, i) => (
                  <li key={action[0]} className="flex gap-3 text-[15px] leading-6 text-brand-ink">
                    <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-mint text-xs font-semibold text-brand-deep">
                      {i + 1}
                    </span>
                    <span>{t(action)}</span>
                  </li>
                ))}
              </ol>
              {step.tip ? (
                <p className="mt-4 rounded-xl bg-brand-butter/40 px-3 py-2 text-sm leading-6 text-brand-deep">
                  <span className="font-semibold">{en ? "Tip: " : "小提醒："}</span>
                  {t(step.tip)}
                </p>
              ) : null}
              <Link
                href={step.href}
                className="mt-5 inline-flex rounded-full bg-brand-deep px-4 py-2 text-sm font-medium text-brand-cream hover:bg-brand-teal"
              >
                {t(step.cta)} →
              </Link>
            </div>
          </li>
        ))}
      </ol>

      <section className="rounded-[1.75rem] border border-brand-deep/10 p-6">
        <h2 className="font-serif text-2xl text-brand-deep">{t(guide.statuses.title)}</h2>
        <dl className="mt-4 divide-y divide-brand-deep/8">
          {guide.statuses.rows.map(([label, detail, tone]) => (
            <div key={label[0]} className="grid gap-1 py-3 sm:grid-cols-[9rem_minmax(0,1fr)] sm:items-center sm:gap-4">
              <dt>
                <span className={cn("inline-block rounded-full px-3 py-1 text-xs font-medium", tones[tone])}>{t(label)}</span>
              </dt>
              <dd className="text-sm leading-6 text-brand-ink">{t(detail)}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="faq" className="scroll-mt-24">
        <div className="flex items-center gap-3">
          <span className="relative size-12 shrink-0">
            <Image src="/campus-deal-assets/decor/tuxedo-cat.png" alt="" fill sizes="48px" className="object-contain" />
          </span>
          <h2 className="font-serif text-2xl text-brand-deep">{en ? "FAQ" : "常見問題"}</h2>
        </div>
        <div className="mt-4 space-y-3">
          {guide.faq.map(([question, answer], index) => (
            <details key={question[0]} open={index === 0} className="rounded-2xl border border-brand-deep/10 bg-brand-surface/60 px-5 py-4">
              <summary className="cursor-pointer font-medium text-brand-deep">{t(question)}</summary>
              <p className="mt-2 text-sm leading-6 text-brand-muted">{t(answer)}</p>
            </details>
          ))}
        </div>
      </section>

      <div className="flex justify-center">
        <Link href={guide.home} className="rounded-full border border-brand-deep/25 px-5 py-2.5 text-sm font-medium text-brand-deep hover:bg-brand-sage/20">
          {en ? "Back to home" : "回到首頁開始使用"}
        </Link>
      </div>
    </div>
  );
}
