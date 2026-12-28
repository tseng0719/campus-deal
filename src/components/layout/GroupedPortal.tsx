"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { GuideIntro, GuideNavLink } from "@/components/guide/GuideEntry";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { portalGuides, type GuideRole } from "@/lib/portal-guides";
import { cn } from "@/lib/utils";

export type NavItem = { href: string; zh: string; en: string; match?: string[]; exclude?: string[] };
export type NavGroup = { id: string; zh: string; en: string; items: NavItem[] };

const within = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);

export function navItemIsCurrent(pathname: string, item: NavItem) {
  if (item.exclude?.some((href) => within(pathname, href))) return false;
  return (item.match ?? [item.href]).some((href) => within(pathname, href));
}

export function NavBadge({
  count,
  en,
  label,
  className,
}: {
  count: number;
  en: boolean;
  label?: string;
  className?: string;
}) {
  if (count <= 0) return null;
  return (
    <span
      className={cn(
        "inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-brand-coral px-1.5 text-xs font-semibold leading-none text-white",
        className,
      )}
      aria-label={label ?? (en ? `${count} new updates` : `${count} 則新訊息`)}
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}

export function GroupedPortal({
  title,
  home,
  groups,
  counts,
  homeCount,
  badgeLabel,
  banner,
  guide,
  children,
}: {
  guide?: GuideRole;
  title: string;
  home: NavItem;
  groups: NavGroup[];
  counts: Record<string, number>;
  homeCount: number;
  badgeLabel?: (count: number) => string;
  banner?: (current: NavItem | undefined) => ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const { locale } = useLocale();
  const en = locale === "en";
  const [mobileGroup, setMobileGroup] = useState<string | null>(null);

  const isCurrent = (item: NavItem) => (item.href === home.href ? pathname === home.href : navItemIsCurrent(pathname, item));
  const currentGroup = groups.find((group) => group.items.some(isCurrent));
  const currentItem = currentGroup?.items.find(isCurrent);
  const shownGroup = groups.find((group) => group.id === mobileGroup) ?? currentGroup ?? groups[0];
  const countOf = (item: NavItem) => (item.href === home.href ? homeCount : counts[item.href] ?? 0);
  const groupCount = (group: NavGroup) => group.items.reduce((sum, item) => sum + countOf(item), 0);
  const badge = (count: number) => <NavBadge count={count} en={en} label={badgeLabel?.(count)} />;
  const navLabel = en ? "Portal navigation" : "後台導覽";

  const link = (item: NavItem) => {
    const active = isCurrent(item);
    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={active ? "page" : undefined}
        onClick={() => setMobileGroup(null)}
        className={cn(
          "flex items-center justify-between gap-2 rounded-full px-3 py-1.5 text-sm text-brand-muted hover:bg-brand-sage/15 hover:text-brand-deep",
          active && "bg-brand-sage/30 font-medium text-brand-deep hover:bg-brand-sage/30",
        )}
      >
        <span>{en ? item.en : item.zh}</span>
        {badge(countOf(item))}
      </Link>
    );
  };

  return (
    <div className="mx-auto grid min-h-[70vh] max-w-6xl grid-rows-[auto_1fr] md:grid-cols-[240px_minmax(0,1fr)] md:grid-rows-1">
      <aside className="min-w-0 md:border-r md:border-brand-deep/8">
        <div className="px-4 py-5 md:sticky md:top-20 md:max-h-[calc(100vh-5rem)] md:overflow-y-auto md:px-5 md:py-8">
          <div className="flex flex-wrap items-center justify-between gap-3 md:block">
            <p className="font-serif text-xl text-brand-deep">{title}</p>
            {guide ? <GuideNavLink role={guide} active={pathname === portalGuides[guide].href} className="md:mt-3" /> : null}
          </div>

          <nav aria-label={navLabel} className="mt-5 hidden flex-col gap-1 md:flex">
            {link(home)}
            {groups.map((group) => (
              <div key={group.id} className="mt-3 flex flex-col gap-1 border-t border-brand-deep/8 pt-3">
                <p className="px-3 pb-1 text-xs font-semibold tracking-[0.12em] text-brand-teal">
                  {en ? group.en : group.zh}
                </p>
                {group.items.map(link)}
              </div>
            ))}
          </nav>

          <nav aria-label={navLabel} className="mt-4 md:hidden">
            <div className="flex gap-2 overflow-x-auto pb-2">
              <Link
                href={home.href}
                onClick={() => setMobileGroup(null)}
                className={cn(
                  "flex shrink-0 items-center gap-1.5 rounded-full border border-brand-deep/15 px-3 py-1.5 text-sm text-brand-deep",
                  pathname === home.href && !mobileGroup && "border-transparent bg-brand-sage/35",
                )}
              >
                {en ? home.en : home.zh}
                {badge(homeCount)}
              </Link>
              {groups.map((group) => (
                <button
                  key={group.id}
                  type="button"
                  aria-pressed={shownGroup.id === group.id}
                  onClick={() => setMobileGroup(group.id)}
                  className={cn(
                    "flex shrink-0 items-center gap-1.5 rounded-full border border-brand-deep/15 px-3 py-1.5 text-sm text-brand-deep",
                    shownGroup.id === group.id && (mobileGroup || currentGroup) && "border-transparent bg-brand-sage/35",
                  )}
                >
                  {en ? group.en : group.zh}
                  {badge(groupCount(group))}
                </button>
              ))}
            </div>
            <div className="mt-1 flex flex-wrap gap-1.5">{shownGroup.items.map(link)}</div>
          </nav>
        </div>
      </aside>
      <div className="min-w-0 bg-brand-cream px-4 py-6 md:px-8 md:py-10">
        {guide && pathname === home.href ? <GuideIntro role={guide} /> : null}
        {banner?.(currentItem)}
        {children}
      </div>
    </div>
  );
}
