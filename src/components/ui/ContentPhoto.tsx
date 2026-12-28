import Image from "next/image";
import { isRemoteImage } from "@/lib/content-photo-url";
import { cn } from "@/lib/utils";

export function ContentPhoto({
  src,
  alt = "",
  className,
  sizes = "320px",
}: {
  src: string;
  alt?: string;
  className?: string;
  sizes?: string;
}) {
  if (!src) return null;
  return (
    <span className={cn("relative block shrink-0 overflow-hidden bg-brand-surface", className)}>
      <Image src={src} alt={alt} fill sizes={sizes} unoptimized={isRemoteImage(src)} className="object-cover" />
    </span>
  );
}
