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
  "fju-freedge": "/campus/fju/photos/fridge-share.jpg",
  "fju-office365": "/campus/fju/photos/logos/microsoft365.png",
  "fju-campus-software": "/campus/fju/photos/computer-lab.jpg",
  "fju-fitness-center": "/campus/fju/photos/fitness.jpg",
  "fju-swimming-pool": "/campus/fju/photos/pool.jpg",
  "fju-clinic": "/campus/fju/photos/clinic.jpg",
  "fju-english-reward": "/campus/fju/photos/shelves-hove.jpg",
  "fju-super-easycard": "/campus/fju/photos/easycard.jpg",
  "fju-campus-convenience": "/campus/fju/stickers/boba.png",
  "fju-foodpanda-sa": "/campus/fju/stickers/ramen.png",
  "fju-hospital-discount": "/campus/fju/photos/hospital.jpg",
  "fju-hospital-b1-food": "/campus/fju/stickers/melonpan.png",
  "fju-gept-free": "/campus/fju/stickers/books.png",
  "fju-lib-ieee": "/campus/fju/photos/logos/ieee.png",
  "fju-lib-sciencedirect": "/campus/fju/photos/logos/sciencedirect.png",
  "fju-lib-wos": "/campus/fju/photos/logos/wos.png",
  "fju-lib-jcr": "/campus/fju/photos/journals.jpg",
  "fju-lib-tej": "/campus/fju/photos/stocks.jpg",
  "fju-lib-airiti": "/campus/fju/photos/shelves.jpg",
  "fju-lib-jstor": "/campus/fju/photos/logos/jstor.png",
  "fju-lib-endnote": "/campus/fju/photos/endnote.jpg",
  "fju-lib-turnitin": "/campus/fju/photos/logos/turnitin.png",
  "fju-lib-hyread": "/campus/fju/photos/hyread.jpg",
  "fju-lib-udn": "/campus/fju/photos/newspaper.jpg",
  "fju-lib-iread": "/campus/fju/photos/ereader.jpg",
  "fju-lib-pubu": "/campus/fju/photos/logos/pubu.jpg",
  "fju-lib-kono": "/campus/fju/photos/magazines.jpg",
  "fju-lib-jove": "/campus/fju/photos/lab.jpg",
  "fju-lib-studio": "/campus/fju/photos/studio.jpg",
  "fju-lib-media-room": "/campus/fju/photos/edit-suite.jpg",
  "fju-lib-discussion": "/campus/fju/photos/discussion.jpg",
  "fju-lib-interlibrary": "/campus/fju/fahy-library.jpg",
  "fju-lib-instruction": "/campus/fju/fahy-library.jpg",
};

const DEFAULT_FALLBACK = "/campus/fju/stickers/coupon.png";

type SchoolPhotoKind = "campus" | "library" | "sports" | "dorm";

/** Local Wikimedia campus photos under /campus/schools/{slug}/ */
const schoolPhotos: Record<string, SchoolPhotoKind[]> = {
  ntu: ["campus", "library", "dorm"],
  nccu: ["campus", "library"],
  ntnu: ["campus"],
  ntust: ["campus", "library", "sports"],
  ntut: ["campus", "library"],
  ntue: ["campus", "sports"],
  ntub: ["campus"],
  tnua: ["campus", "library"],
  tmu: ["campus", "sports"],
  scu: ["campus"],
  mcu: ["campus"],
  pccu: ["campus"],
  usc: ["campus", "sports"],
  shu: ["campus", "library"],
  ttu: ["campus"],
  cute: ["campus"],
  cust: ["campus"],
  ntpu: ["campus"],
  ntua: ["campus", "library"],
  tku: ["campus", "library", "sports"],
  chihlee: ["campus"],
  hwh: ["campus"],
  hfu: ["campus"],
  mmc: ["campus"],
};

function dealPurpose(slug: string): SchoolPhotoKind | null {
  const key = slug.split("-").slice(1).join("-");
  if (key === "library") return "library";
  if (key === "sports") return "sports";
  if (key === "dorm") return "dorm";
  if (key) return "campus";
  return null;
}

export function schoolCoverForDeal(slug: string) {
  const school = slug.split("-")[0];
  const kinds = schoolPhotos[school];
  if (!kinds?.length) return "";
  const purpose = dealPurpose(slug);
  if (purpose && kinds.includes(purpose)) {
    return `/campus/schools/${school}/${purpose}.jpg`;
  }
  if (kinds.includes("campus")) return `/campus/schools/${school}/campus.jpg`;
  if (kinds.includes("library")) return `/campus/schools/${school}/library.jpg`;
  return `/campus/schools/${school}/${kinds[0]}.jpg`;
}

function isGenericCover(src: string) {
  return (
    src.startsWith("/illustrations/") ||
    src.includes("/campus/fju/stickers/")
  );
}

/** Skip search-page / non-image URLs that break cover rendering. */
function isUsableCover(src: string) {
  if (!src) return false;
  if (/google\.[^/]+\/imgres/i.test(src)) return false;
  if (/^https?:\/\/(www\.)?google\./i.test(src)) return false;
  return true;
}

export function resolveDealCover(opts: {
  slug: string;
  categorySlug?: string;
  coverImageUrl?: string;
}) {
  const cover = opts.coverImageUrl?.trim();
  const schoolCover = schoolCoverForDeal(opts.slug);
  if (schoolCover && (!cover || !isUsableCover(cover) || isGenericCover(cover))) {
    return schoolCover;
  }
  if (cover && isUsableCover(cover)) return cover;
  return (
    dealCoverFallback[opts.slug] ||
    schoolCover ||
    categoryStickers[opts.categorySlug || ""] ||
    DEFAULT_FALLBACK
  );
}

export function categorySticker(slug: string) {
  return categoryStickers[slug] || DEFAULT_FALLBACK;
}

const containedCoverFragments = [
  "/campus/fju/stickers/",
  "/campus/fju/photos/logos/",
  "/campus/fju/photos/easycard.jpg",
  "/campus/fju/photos/endnote.jpg",
  "/campus/fju/photos/studio.jpg",
  "/campus/fju/photos/fridge-share.jpg",
  "/campus/fju/freedge-usr-banner.jpg",
];

/** Logos and product shots stay whole; photographs fill the frame. */
export function isContainedCover(src: string) {
  return containedCoverFragments.some((part) => src.includes(part));
}

export function isStickerCover(src: string) {
  return src.includes("/campus/fju/stickers/");
}

export function coverObjectPosition(src: string) {
  if (src.includes("shelves-hove")) return "object-[center_34%]";
  return "object-center";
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
