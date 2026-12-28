import Image from "next/image";
import { iconForCategoryName } from "@/lib/illustrations";

type CategoryIconProps = {
  name: string;
  className?: string;
  photoUrl?: string;
};

export function CategoryIcon({ name, className = "h-8 w-8", photoUrl }: CategoryIconProps) {
  return (
    <span className={`relative inline-block shrink-0 ${photoUrl ? "overflow-hidden rounded-full" : ""} ${className}`}>
      <Image
        src={photoUrl || iconForCategoryName(name)}
        alt=""
        fill
        unoptimized={Boolean(photoUrl)}
        className={photoUrl ? "object-cover" : "object-contain"}
        sizes="48px"
      />
    </span>
  );
}
