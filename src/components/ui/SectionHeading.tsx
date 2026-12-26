import Link from "next/link";
import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
  align?: "left" | "center";
  className?: string;
  tone?: "default" | "inverse";
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  href,
  linkLabel,
  align = "left",
  className,
  tone = "default",
}: SectionHeadingProps) {
  const inverse = tone === "inverse";
  return (
    <div
      className={cn(
        "mb-8 flex flex-col gap-3 md:mb-12",
        align === "center" && "items-center text-center",
        href && "md:flex-row md:items-end md:justify-between",
        className,
      )}
    >
      <div className={cn(align === "center" && "max-w-2xl")}>
        {eyebrow ? (
          <p className="mb-1 text-sm tracking-[0.08em] text-brand-teal">
            {eyebrow}
          </p>
        ) : null}
        <h2 className={`magazine-title text-3xl leading-tight md:text-[2.35rem] ${inverse ? "text-brand-cream" : ""}`}>
          {title}
        </h2>
        <span className={cn("magazine-underline", align === "center" && "mx-auto")} />
        {description ? (
          <p className={`mt-3 max-w-xl text-base leading-relaxed md:text-lg ${inverse ? "text-brand-cream/80" : "text-brand-muted"}`}>
            {description}
          </p>
        ) : null}
      </div>
      {href && linkLabel ? (
        <Link
          href={href}
          className={`inline-flex shrink-0 items-center rounded-full px-4 py-2 text-sm ${
            inverse
              ? "bg-brand-butter text-brand-deep hover:bg-white"
              : "text-brand-deep hover:text-brand-teal"
          }`}
        >
          {linkLabel} →
        </Link>
      ) : null}
    </div>
  );
}
