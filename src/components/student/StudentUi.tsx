import Link from "next/link";
import { cn } from "@/lib/utils";

export const primaryButton =
  "inline-flex items-center justify-center rounded-full bg-brand-deep px-4 py-2 text-sm text-brand-cream hover:bg-brand-teal disabled:opacity-50";
export const secondaryButton =
  "inline-flex items-center justify-center rounded-full border border-brand-deep/20 px-4 py-2 text-sm text-brand-deep hover:bg-brand-sage/20 disabled:opacity-50";

export function StudentHeading({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="magazine-title text-3xl">{title}</h1>
        {description ? <p className="mt-2 max-w-xl text-sm text-brand-muted">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function FilterChips<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: string; count?: number }[];
  onChange: (value: T) => void;
}) {
  return (
    <div className="mt-5 flex flex-wrap gap-2">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={cn(
            "rounded-full px-3 py-1.5 text-sm",
            value === option.value
              ? "bg-brand-deep text-brand-cream"
              : "bg-brand-sage/15 text-brand-deep hover:bg-brand-sage/30",
          )}
        >
          {option.label}
          {option.count !== undefined ? <span className="ml-1.5 opacity-70">{option.count}</span> : null}
        </button>
      ))}
    </div>
  );
}

export function EmptyState({
  text,
  href,
  action,
}: {
  text: string;
  href?: string;
  action?: string;
}) {
  return (
    <div className="mt-6 rounded-3xl bg-brand-surface/70 px-6 py-10 text-center">
      <p className="text-sm text-brand-muted">{text}</p>
      {href && action ? (
        <Link href={href} className={cn(primaryButton, "mt-4")}>
          {action}
        </Link>
      ) : null}
    </div>
  );
}
