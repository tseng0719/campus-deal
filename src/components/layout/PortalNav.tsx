import Link from "next/link";
import { cn } from "@/lib/utils";

type PortalLink = {
  href: string;
  label: string;
  match?: string[];
  badge?: React.ReactNode;
};

type PortalNavProps = {
  title: string;
  links: PortalLink[];
  activePath?: string;
  wrapOnMobile?: boolean;
};

function linkIsActive(path: string | undefined, link: PortalLink) {
  if (!path) return false;
  if (link.match?.length) {
    return link.match.some((href) => path === href || path.startsWith(`${href}/`));
  }
  if (link.href === "/student" || link.href === "/merchant" || link.href === "/admin") {
    return path === link.href;
  }
  return path === link.href || path.startsWith(`${link.href}/`);
}

export function PortalNav({ title, links, activePath, wrapOnMobile }: PortalNavProps) {
  return (
    <aside className="min-w-0 md:border-r md:border-brand-deep/8">
      <div className="px-4 py-5 md:px-5 md:py-8">
        <p className="font-serif text-xl text-brand-deep">{title}</p>
        <nav
          className={cn(
            "mt-4 flex gap-2 md:mt-6 md:flex-col md:gap-1.5",
            wrapOnMobile ? "flex-wrap md:flex-nowrap" : "overflow-x-auto",
          )}
        >
          {links.map((link) => {
            const active = linkIsActive(activePath, link);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex shrink-0 items-center justify-between gap-2 rounded-full px-3 py-2 text-sm text-brand-muted hover:bg-brand-sage/15 hover:text-brand-deep",
                  active && "bg-brand-sage/30 text-brand-deep hover:bg-brand-sage/30 hover:text-brand-deep",
                )}
              >
                <span>{link.label}</span>
                {link.badge}
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}

export function PortalShell({
  title,
  links,
  activePath,
  wrapOnMobile,
  children,
}: PortalNavProps & { children: React.ReactNode }) {
  return (
    <div className="mx-auto grid min-h-[70vh] max-w-6xl md:grid-cols-[240px_1fr]">
      <PortalNav title={title} links={links} activePath={activePath} wrapOnMobile={wrapOnMobile} />
      <div className="min-w-0 bg-brand-cream px-4 py-8 md:px-8 md:py-10">{children}</div>
    </div>
  );
}

export function StatBlock({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="border-b border-brand-deep/8 px-1 py-4">
      <p className="text-xs tracking-[0.14em] text-brand-teal">{label}</p>
      <p className="mt-2 font-serif text-3xl text-brand-deep">{value}</p>
      {hint ? <p className="mt-1 text-xs text-brand-muted">{hint}</p> : null}
    </div>
  );
}
