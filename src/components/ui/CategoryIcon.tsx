import Image from "next/image";
import { iconForCategoryName } from "@/lib/illustrations";

type CategoryIconProps = {
  name: string;
  className?: string;
};

export function CategoryIcon({ name, className = "h-8 w-8" }: CategoryIconProps) {
  return (
    <span className={`relative inline-block shrink-0 ${className}`}>
      <Image
        src={iconForCategoryName(name)}
        alt=""
        fill
        className="object-contain"
        sizes="48px"
      />
    </span>
  );
}
