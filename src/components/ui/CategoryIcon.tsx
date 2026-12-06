type CategoryIconProps = {
  name: string;
  className?: string;
};

export function CategoryIcon({ name, className = "h-8 w-8" }: CategoryIconProps) {
  const stroke = "currentColor";

  switch (name) {
    case "food":
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden>
          <path
            d="M16 10v18M12 10c0 6 4 8 4 12M20 10c0 6-4 8-4 12M16 28v10M30 12v26M34 12c2.5 3 4 7 4 12 0 6-2 10-4 12"
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
    case "fashion":
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden>
          <path
            d="M18 12h12l4 8-4 2v14H18V22l-4-2 4-8Z"
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M22 12c0 2 1.5 4 2 4s2-2 2-4"
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
    case "leisure":
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden>
          <rect
            x="10"
            y="14"
            width="28"
            height="20"
            rx="2"
            stroke={stroke}
            strokeWidth="1.6"
          />
          <path
            d="M18 34v4M30 34v4M14 22h20"
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
    case "tech":
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden>
          <rect
            x="12"
            y="12"
            width="24"
            height="18"
            rx="2"
            stroke={stroke}
            strokeWidth="1.6"
          />
          <path
            d="M20 36h8M24 30v6"
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
    case "travel":
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden>
          <path
            d="M10 30c6-10 10-14 14-14s8 4 14 14"
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx="24" cy="18" r="3" stroke={stroke} strokeWidth="1.6" />
          <path
            d="M16 34h16"
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
    case "life":
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden>
          <path
            d="M16 18h16v18H16V18Z"
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M20 18v-3h8v3M20 26h8M20 31h5"
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden>
          <circle cx="24" cy="24" r="10" stroke={stroke} strokeWidth="1.6" />
        </svg>
      );
  }
}
