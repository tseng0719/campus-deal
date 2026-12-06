import Link from "next/link";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "accent";

const variants: Record<Variant, string> = {
  primary:
    "bg-brand-deep text-brand-cream hover:bg-brand-teal transition-colors",
  secondary:
    "border-2 border-brand-deep/40 text-brand-ink hover:border-brand-deep hover:bg-brand-deep/5 transition-colors",
  ghost: "text-brand-ink hover:text-brand-teal transition-colors",
  accent:
    "bg-brand-coral text-brand-ink hover:brightness-95 transition-colors",
};

type ButtonProps = {
  children: React.ReactNode;
  href?: string;
  variant?: Variant;
  className?: string;
  type?: "button" | "submit";
  onClick?: () => void;
};

export function Button({
  children,
  href,
  variant = "primary",
  className,
  type = "button",
  onClick,
}: ButtonProps) {
  const classes = cn(
    "inline-flex items-center justify-center gap-2 whitespace-nowrap px-5 py-3 text-base font-medium",
    variants[variant],
    className,
  );

  if (href) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} onClick={onClick} className={classes}>
      {children}
    </button>
  );
}
