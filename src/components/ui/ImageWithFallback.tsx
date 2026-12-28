"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import { isRemoteImage } from "@/lib/content-photo-url";

type ImageWithFallbackProps = Omit<ImageProps, "src" | "onError"> & {
  src: string;
  fallbackSrc: string;
};

export function ImageWithFallback({
  src,
  fallbackSrc,
  alt,
  ...props
}: ImageWithFallbackProps) {
  const [current, setCurrent] = useState(src || fallbackSrc);

  return (
    <Image
      {...props}
      src={current}
      alt={alt}
      unoptimized={props.unoptimized || isRemoteImage(current)}
      onError={() => {
        if (current !== fallbackSrc) setCurrent(fallbackSrc);
      }}
    />
  );
}
