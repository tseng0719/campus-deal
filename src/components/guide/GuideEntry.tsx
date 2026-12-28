"use client";

import Image from "next/image";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { portalGuides, type GuideRole } from "@/lib/portal-guides";
import { cn } from "@/lib/utils";

const listeners = new Set<() => void>();
const key = (role: GuideRole) => `campus-deal-guide-hidden-${role}`;

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function readHidden(role: GuideRole) {
  try {
    return window.localStorage.getItem(key(role)) === "1";
  } catch {
    return false;
  }
}

export function GuideNavLink({ role, active, className }: { role: GuideRole; active: boolean; className?: string }) {
  const { locale } = useLocale();
  return (
    <Link
      href={portalGuides[role].href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium text-brand-deep transition-colors",
        active ? "border-brand-deep bg-brand-butter" : "border-brand-deep/20 bg-brand-butter/50 hover:bg-brand-butter/80",
        className,
      )}
    >
      <span aria-hidden className="flex size-5 items-center justify-center rounded-full bg-brand-deep text-xs text-brand-cream">?</span>
      {locale === "en" ? "How to use" : "使用說明"}
    </Link>
  );
}

export function GuideIntro({ role }: { role: GuideRole }) {
  const { locale } = useLocale();
  const en = locale === "en";
  const hidden = useSyncExternalStore(subscribe, () => readHidden(role), () => false);
  if (hidden) return null;
  const guide = portalGuides[role];
  const t = (text: readonly [string, string]) => text[en ? 1 : 0];

  function hide() {
    try {
      window.localStorage.setItem(key(role), "1");
    } catch {}
    listeners.forEach((listener) => listener());
  }

  return (
    <section className="mb-8 flex flex-col gap-4 rounded-[1.5rem] border border-brand-deep/10 bg-brand-butter/40 p-4 sm:flex-row sm:items-center sm:p-5" aria-label={t(guide.title)}>
      <span className="relative size-16 shrink-0 sm:size-20">
        <Image src={guide.hero} alt="" fill sizes="80px" className="object-contain" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-serif text-lg text-brand-deep">{en ? "New here? Start with the guide" : "第一次使用？先看看使用說明"}</p>
        <p className="mt-1 text-sm leading-6 text-brand-deep/75">{guide.flow.map(t).join(" → ")}</p>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <Link href={guide.href} className="rounded-full bg-brand-deep px-4 py-2 text-sm font-medium text-brand-cream hover:bg-brand-teal">
          {en ? "Open guide" : "查看使用說明"}
        </Link>
        <button type="button" onClick={hide} className="text-sm text-brand-muted underline underline-offset-4 hover:text-brand-deep">
          {en ? "Hide" : "收起"}
        </button>
      </div>
    </section>
  );
}
