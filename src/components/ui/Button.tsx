import Link from "next/link";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "accent";

const variants: Record<Variant, string> = {
  primary:
    "bg-brand-deep text-brand-cream hover:bg-brand-teal transition-colors",
  secondary:
    "bg-brand-sage/25 text-brand-deep hover:bg-brand-sage/40 transition-colors",
  ghost: "text-brand-deep underline decoration-brand-sage decoration-1 underline-offset-4 hover:text-brand-teal transition-colors",
  accent:
    "bg-brand-butter/80 text-brand-deep hover:bg-brand-butter transition-colors",
};

type ButtonProps = {
  children: React.ReactNode;
  href?: string;
  variant?: Variant;
  className?: string;
  type?: "button" | "submit";
  onClick?: () => void;
  disabled?: boolean;
};

export function Button({
  children,
  href,
  variant = "primary",
  className,
  type = "button",
  onClick,
  disabled,
}: ButtonProps) {
  const classes = cn(
    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 py-3 text-base font-medium",
    variants[variant],
    disabled && "cursor-not-allowed opacity-60",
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
    <button type={type} onClick={onClick} disabled={disabled} className={classes}>
      {children}
    </button>
  );
}
