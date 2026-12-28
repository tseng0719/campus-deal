"use client";

import type { ReactNode } from "react";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export const inputClass =
  "mt-1.5 w-full border border-brand-deep/20 bg-white px-3 py-2.5 text-base text-brand-ink outline-none transition-colors placeholder:text-brand-deep/35 focus:border-brand-deep";

/** A titled block of the admin editor: number, title, one-line purpose, then fields. */
export function FormSection({
  step,
  title,
  description,
  children,
}: {
  step: number;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="border border-brand-deep/15 bg-brand-cream">
      <header className="flex items-start gap-3 border-b-2 border-brand-deep/10 bg-brand-mint/30 px-5 py-4">
        <span
          aria-hidden
          className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center bg-brand-deep text-sm font-medium text-brand-cream"
        >
          {step}
        </span>
        <div>
          <h3 className="font-serif text-lg leading-tight text-brand-ink">{title}</h3>
          {description ? (
            <p className="mt-0.5 text-sm text-brand-muted">{description}</p>
          ) : null}
        </div>
      </header>
      <div className="grid gap-x-5 gap-y-5 p-5 md:grid-cols-2">{children}</div>
    </section>
  );
}

/** Label + control + hint. `wide` makes it span both columns. */
export function Field({
  label,
  hint,
  required,
  publishRequired,
  wide,
  children,
}: {
  label: string;
  hint?: string;
  required?: boolean;
  /** Required only before the deal can be published. */
  publishRequired?: boolean;
  wide?: boolean;
  children: ReactNode;
}) {
  const { locale } = useLocale();
  return (
    <label className={`block text-sm ${wide ? "md:col-span-2" : ""}`}>
      <span className="font-medium text-brand-ink">
        {label}
        {required ? <span className="ml-1 text-brand-coral">*</span> : null}
        {publishRequired ? (
          <span className="ml-2 bg-brand-butter/50 px-1.5 py-0.5 text-xs font-normal text-brand-deep">
            {locale === "en" ? "Required before publishing" : "發布前必填"}
          </span>
        ) : null}
      </span>
      {children}
      {hint ? <span className="mt-1 block text-xs text-brand-muted">{hint}</span> : null}
    </label>
  );
}

const statusStyle: Record<string, string> = {
  published: "bg-brand-mint text-brand-deep",
  draft: "bg-brand-butter/60 text-brand-ink",
  archived: "bg-brand-deep/10 text-brand-muted",
};
const statusLabel: Record<string, { zh: string; en: string }> = {
  published: { zh: "已發布", en: "Published" },
  draft: { zh: "草稿", en: "Draft" },
  archived: { zh: "封存", en: "Archived" },
};

export function StatusBadge({ status }: { status: string }) {
  const { locale } = useLocale();
  const pair = statusLabel[status];
  return (
    <span
      className={`inline-block px-2 py-0.5 text-xs ${statusStyle[status] ?? statusStyle.draft}`}
    >
      {pair ? pair[locale === "en" ? "en" : "zh"] : status}
    </span>
  );
}
