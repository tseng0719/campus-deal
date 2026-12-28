/** Category stickers & cover fallbacks for FJU campus deals magazine UI */

import { isUploadedPhoto } from "@/lib/content-photo-url";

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

type DealPurpose =
  | "library"
  | "sports"
  | "pool"
  | "dorm"
  | "software"
  | "wifi"
  | "office"
  | "health"
  | "counseling"
  | "food"
  | "travel"
  | "id"
  | "learning"
  | "life";

function dealKey(slug: string) {
  return slug.split("-").slice(1).join("-").toLowerCase();
}

function dealPurpose(slug: string, nameZh = "", summaryZh = ""): DealPurpose {
  const key = dealKey(slug);
  const title = `${key} ${nameZh}`.toLowerCase();
  const hay = `${title} ${summaryZh}`.toLowerCase();

  if (
    key === "library" ||
    key.startsWith("lib-") ||
    /圖書館|館藏|資料庫|期刊|library/.test(title)
  ) {
    return "library";
  }
  if (
    key.includes("pool") ||
    key.includes("swimming") ||
    /游泳池|泳池/.test(nameZh)
  ) {
    return "pool";
  }
  if (
    key === "sports" ||
    key.includes("fitness") ||
    /體育|體適能|fitness|gym/.test(title)
  ) {
    return "sports";
  }
  if (key === "dorm" || /宿舍/.test(nameZh)) return "dorm";
  if (
    key.includes("office365") ||
    /office\s*365|office365|microsoft 365/.test(hay)
  ) {
    return "office";
  }
  if (key === "wifi" || /無線網路|wifi/.test(title)) return "wifi";
  if (
    key === "it-center" ||
    key === "campus-software" ||
    /資訊中心|電腦教室|軟體|software/.test(title)
  ) {
    return "software";
  }
  if (
    key === "dining" ||
    key.includes("food") ||
    key === "freedge" ||
    key.includes("convenience") ||
    /餐廳|飲食|美食|食享|便利|foodpanda/.test(title)
  ) {
    return "food";
  }
  if (
    key === "health" ||
    key === "clinic" ||
    key.includes("hospital") ||
    /衛生|保健|診所|醫院|健康中心/.test(title)
  ) {
    return "health";
  }
  if (key === "counseling" || /諮商|心理輔導/.test(title)) return "counseling";
  if (key === "shuttle" || /校車|接駁|校園交通/.test(title)) return "travel";
  if (
    key.includes("student-id") ||
    key.includes("easycard") ||
    /學生證|悠遊卡/.test(title)
  ) {
    return "id";
  }
  if (
    key.includes("english") ||
    key.includes("gept") ||
    /雙語|英語|英檢|學習獎勵/.test(title)
  ) {
    return "learning";
  }
  return "life";
}

export function schoolCoverForDeal(slug: string, nameZh = "", summaryZh = "") {
  const school = slug.split("-")[0];
  const kinds = schoolPhotos[school];
  if (!kinds?.length) return "";
  const purpose = dealPurpose(slug, nameZh, summaryZh);
  if (purpose === "library" && kinds.includes("library")) {
    return `/campus/schools/${school}/library.jpg`;
  }
  if (purpose === "sports" && kinds.includes("sports")) {
    return `/campus/schools/${school}/sports.jpg`;
  }
  if (purpose === "dorm" && kinds.includes("dorm")) {
    return `/campus/schools/${school}/dorm.jpg`;
  }
  return "";
}

function photoForPurpose(
  slug: string,
  purpose: DealPurpose,
  nameZh = "",
  summaryZh = "",
) {
  const mapped = dealCoverFallback[slug];
  if (mapped && !mapped.includes("/stickers/")) return mapped;

  const schoolPhoto = schoolCoverForDeal(slug, nameZh, summaryZh);
  if (schoolPhoto) return schoolPhoto;

  if (purpose === "library") return "/campus/fju/fahy-library.jpg";
  if (purpose === "sports") return "/campus/fju/photos/fitness.jpg";
  if (purpose === "pool") return "/campus/fju/photos/pool.jpg";
  if (purpose === "dorm") return "";
  if (purpose === "software") return "/campus/fju/photos/computer-lab.jpg";
  if (purpose === "wifi") return "";
  if (purpose === "office") return "/campus/fju/photos/logos/microsoft365.png";
  if (purpose === "health") return "/campus/fju/photos/clinic.jpg";
  if (purpose === "counseling") return "";
  if (purpose === "food") {
    const key = dealKey(slug);
    if (key === "freedge") return "/campus/fju/photos/fridge-share.jpg";
    if (key === "dining" || /餐廳|飲食/.test(nameZh)) {
      return "/offers/merchant/danbing-set.jpg";
    }
    return "";
  }
  if (purpose === "id") return "/campus/fju/photos/easycard.jpg";
  return "";
}

function illustrationForPurpose(purpose: DealPurpose, categorySlug?: string) {
  if (purpose === "library" || purpose === "learning") {
    return "/illustrations/learning.jpg";
  }
  if (purpose === "software" || purpose === "wifi" || purpose === "office") {
    return "/illustrations/tech.jpg";
  }
  if (purpose === "food") return "/illustrations/food.jpg";
  if (purpose === "travel") return "/illustrations/travel.jpg";
  if (purpose === "sports" || purpose === "pool") {
    return "/illustrations/leisure.jpg";
  }
  if (categorySlug === "food") return "/illustrations/food.jpg";
  if (categorySlug === "fashion") return "/illustrations/fashion.jpg";
  if (categorySlug === "leisure") return "/illustrations/leisure.jpg";
  if (categorySlug === "tech") return "/illustrations/tech.jpg";
  if (categorySlug === "travel") return "/illustrations/travel.jpg";
  if (categorySlug === "learning") return "/illustrations/learning.jpg";
  return "/illustrations/life.jpg";
}

function isPlacePhoto(src: string) {
  return (
    src.includes("/campus/schools/") ||
    /\/campus\/fju\/(gate|campus-|chapel|hero-plaza)/.test(src)
  );
}

function isKnownTopicPhoto(src: string) {
  return /clinic|hospital|easycard|computer-lab|fitness|pool|library|dorm|danbing|latte|pearl-milk|fridge|microsoft365|ieee|jstor|shelves|journals|hyread|endnote|ereader|newspaper|magazines|studio|discussion|edit-suite|stocks|photos\/lab|youbike|cinema|github-coding|headphones|thsrc-train|design-workspace|student-notes|laptop|laundry|tote-bag/.test(
    src,
  );
}

function coverFitsPurpose(src: string, purpose: DealPurpose) {
  if (purpose === "library") {
    return /library|shelves|fahy|kungpo|journal|ereader|magazine|newspaper|hyread|endnote|discussion|studio|edit-suite|stocks|photos\/lab|logos\/(ieee|jstor|sciencedirect|wos|turnitin|pubu)/.test(
      src,
    );
  }
  if (purpose === "sports") return /sports|fitness/.test(src);
  if (purpose === "pool") return /pool/.test(src);
  if (purpose === "dorm") return /dorm/.test(src);
  if (purpose === "software") return /computer-lab|laptop|coding/.test(src);
  if (purpose === "wifi") return /wifi|wireless/.test(src);
  if (purpose === "office") {
    return /microsoft365|computer-lab|student-notes/.test(src);
  }
  if (purpose === "health") return /clinic|hospital/.test(src);
  if (purpose === "counseling") return /counsel|consult/.test(src);
  if (purpose === "food") {
    return /danbing|latte|pearl-milk|food|fridge/.test(src);
  }
  if (purpose === "id") return /easycard|id-card/.test(src);
  if (purpose === "travel") return /thsrc|youbike|shuttle|bus|train/.test(src);
  if (purpose === "learning") return /learning|classroom|english/.test(src);
  if (isPlacePhoto(src) || isKnownTopicPhoto(src)) return false;
  return true;
}

function isGenericCover(src: string) {
  return (
    src.startsWith("/illustrations/") ||
    src.includes("/campus/fju/stickers/") ||
    src.includes("/campus-deal-assets/")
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
  nameZh?: string;
  summaryZh?: string;
}) {
  const purpose = dealPurpose(opts.slug, opts.nameZh, opts.summaryZh);
  const cover = opts.coverImageUrl?.trim();
  if (cover && isUploadedPhoto(cover)) return cover;
  if (
    cover &&
    isUsableCover(cover) &&
    !isGenericCover(cover) &&
    coverFitsPurpose(cover, purpose)
  ) {
    return cover;
  }
  return (
    photoForPurpose(opts.slug, purpose, opts.nameZh, opts.summaryZh) ||
    illustrationForPurpose(purpose, opts.categorySlug)
  );
}

export function categorySticker(slug: string) {
  return categoryStickers[slug] || DEFAULT_FALLBACK;
}

const containedCoverFragments = [
  "/illustrations/",
  "/campus-deal-assets/",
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
