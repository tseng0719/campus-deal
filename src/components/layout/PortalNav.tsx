import Link from "next/link";
import { cn } from "@/lib/utils";

type PortalLink = {
  href: string;
  label: string;
  match?: string[];
};

type PortalNavProps = {
  title: string;
  links: PortalLink[];
  activePath?: string;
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

export function PortalNav({ title, links, activePath }: PortalNavProps) {
  return (
    <aside className="border-b border-brand-deep/10 bg-[#F3EFE3] md:border-b-0 md:border-r">
      <div className="px-4 py-5 md:px-5">
        <p className="font-serif text-lg text-brand-deep">{title}</p>
        <nav className="mt-4 flex gap-2 overflow-x-auto md:mt-6 md:flex-col md:gap-1">
          {links.map((link) => {
            const active = linkIsActive(activePath, link);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "shrink-0 px-3 py-2 text-sm text-brand-deep/70 hover:text-brand-deep",
                  active && "bg-brand-cream text-brand-deep",
                )}
              >
                {link.label}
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
  children,
}: PortalNavProps & { children: React.ReactNode }) {
  return (
    <div className="mx-auto grid min-h-[70vh] max-w-6xl md:grid-cols-[220px_1fr]">
      <PortalNav title={title} links={links} activePath={activePath} />
      <div className="px-4 py-8 md:px-8 md:py-10">{children}</div>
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
    <div className="border-t border-brand-deep/15 pt-4">
      <p className="text-xs tracking-[0.14em] text-brand-teal">{label}</p>
      <p className="mt-2 font-serif text-3xl text-brand-deep">{value}</p>
      {hint ? <p className="mt-1 text-xs text-brand-deep/55">{hint}</p> : null}
    </div>
  );
}
