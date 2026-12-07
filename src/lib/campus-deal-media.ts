/** Category stickers & cover fallbacks for FJU campus deals magazine UI */

export const categoryStickers: Record<string, string> = {
  food: "/campus/fju/stickers/melonpan.png",
  learning: "/campus/fju/stickers/books.png",
  life: "/campus/fju/stickers/id-card.png",
  leisure: "/campus/fju/stickers/coupon.png",
  health: "/campus/fju/stickers/id-card.png",
  travel: "/campus/fju/stickers/icecream.png",
  fashion: "/campus/fju/stickers/girl-tote.png",
  tech: "/campus/fju/stickers/books.png",
};

export const dealCoverFallback: Record<string, string> = {
  "fju-freedge": "/campus/fju/freedge-usr-banner.png",
  "fju-office365": "/campus/fju/stickers/books.png",
  "fju-campus-software": "/campus/fju/stickers/books.png",
  "fju-fitness-center": "/campus/fju/campus-overview.jpg",
  "fju-swimming-pool": "/campus/fju/campus-night.jpg",
  "fju-clinic": "/campus/fju/chapel.jpg",
  "fju-english-reward": "/campus/fju/stickers/books.png",
  "fju-super-easycard": "/campus/fju/stickers/id-card.png",
  "fju-campus-convenience": "/campus/fju/stickers/boba.png",
  "fju-foodpanda-sa": "/campus/fju/stickers/ramen.png",
  "fju-hospital-discount": "/campus/fju/chapel.jpg",
  "fju-hospital-b1-food": "/campus/fju/stickers/melonpan.png",
  "fju-gept-free": "/campus/fju/stickers/books.png",
};

const DEFAULT_FALLBACK = "/campus/fju/stickers/coupon.png";

export function resolveDealCover(opts: {
  slug: string;
  categorySlug?: string;
  coverImageUrl?: string;
}) {
  const cover = opts.coverImageUrl?.trim();
  if (cover) return cover;
  return (
    dealCoverFallback[opts.slug] ||
    categoryStickers[opts.categorySlug || ""] ||
    DEFAULT_FALLBACK
  );
}

export function categorySticker(slug: string) {
  return categoryStickers[slug] || DEFAULT_FALLBACK;
}

export function isStickerCover(src: string) {
  return src.includes("/campus/fju/stickers/");
}

/** Prefer large display of price / free / percent tokens in discount labels */
export function splitDiscountLabel(label: string) {
  const text = label.trim();
  if (!text) return { lead: "", rest: "" };

  const freeMatch = text.match(/^(免費|Free)\b(.*)$/i);
  if (freeMatch) {
    return { lead: freeMatch[1], rest: freeMatch[2].trim() };
  }

  const ntMatch = text.match(/^(NT\$?\s*[\d,]+(?:\s*\/\s*NT\$?\s*[\d,]+)?|[\$]?[\d,]+(?:\s*元)?)\s*(.*)$/i);
  if (ntMatch) {
    return { lead: ntMatch[1], rest: ntMatch[2].trim() };
  }

  const percentMatch = text.match(/^(\d+\s*%|\d+\s*折|[\d.]+\s*off)\s*(.*)$/i);
  if (percentMatch) {
    return { lead: percentMatch[1], rest: percentMatch[2].trim() };
  }

  // e.g. 單次 30／學期 800、掛號費 NT$50、獎勵 1,000 元
  const mixed = text.match(
    /^(.*?)(\d[\d,]*(?:\s*\/\s*\d[\d,]*)?|\d+\s*折|免費|Free)(.*)$/i,
  );
  if (mixed && mixed[2]) {
    const lead = `${mixed[1]}${mixed[2]}`.trim();
    return { lead, rest: mixed[3].trim() };
  }

  return { lead: text, rest: "" };
}
