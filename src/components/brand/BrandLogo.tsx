import Image from "next/image";
import { cn } from "@/lib/utils";

type BrandLogoProps = {
  className?: string;
  preload?: boolean;
};

export function BrandLogo({ className, preload }: BrandLogoProps) {
  return (
    <Image
      src="/brand/logo.png"
      alt="Campus Deal"
      width={1945}
      height={808}
      preload={preload}
      className={cn("h-auto w-full object-contain", className)}
    />
  );
}
