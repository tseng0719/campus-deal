import { getCategory } from "@/data/mock";
import type { Offer } from "@/lib/types";

const ASSET = "/campus-deal-assets";
const ILLUSTRATION = "/illustrations";
const MERCHANT_PHOTO = "/offers/merchant";
const CURATED_PHOTO = "/offers/curated";

export const categoryIcons: Record<string, string> = {
  food: `${ASSET}/icons/food.png`,
  fashion: `${ASSET}/icons/shopping.png`,
  leisure: `${ASSET}/icons/drinks.png`,
  tech: `${ASSET}/icons/study.png`,
  travel: `${ASSET}/icons/transport.png`,
  life: `${ASSET}/icons/lifestyle.png`,
  lifestyle: `${ASSET}/icons/lifestyle.png`,
  learning: `${ASSET}/icons/study.png`,
  health: `${ASSET}/icons/lifestyle.png`,
  sports: `${ASSET}/icons/drinks.png`,
};

export const categoryIllustrations: Record<string, string> = {
  food: `${ILLUSTRATION}/food.jpg`,
  fashion: `${ILLUSTRATION}/fashion.jpg`,
  leisure: `${ILLUSTRATION}/leisure.jpg`,
  tech: `${ILLUSTRATION}/tech.jpg`,
  travel: `${ILLUSTRATION}/travel.jpg`,
  life: `${ILLUSTRATION}/life.jpg`,
  lifestyle: `${ILLUSTRATION}/life.jpg`,
  learning: `${ILLUSTRATION}/learning.jpg`,
  health: `${ILLUSTRATION}/life.jpg`,
  sports: `${ILLUSTRATION}/leisure.jpg`,
};

const offerPhotos: Record<string, string> = {
  "demo-partner-drink": `${MERCHANT_PHOTO}/latte.jpg`,
  "demo-partner-review": `${MERCHANT_PHOTO}/danbing-set.jpg`,
  "bean-lab-americano": `${MERCHANT_PHOTO}/latte.jpg`,
  "bean-lab-brunch": `${MERCHANT_PHOTO}/danbing-set.jpg`,
  "linen-days-tote": `${MERCHANT_PHOTO}/tote-bag.jpg`,
  "cinema-wednesday": `${MERCHANT_PHOTO}/cinema.jpg`,
  "cinema-doc": `${MERCHANT_PHOTO}/cinema.jpg`,
  "bytenest-year": `${MERCHANT_PHOTO}/laptop.jpg`,
  "green-ride-month": `${MERCHANT_PHOTO}/youbike.jpg`,
  "daily-wash-dry": `${MERCHANT_PHOTO}/laundry.png`,
  "github-student-pack": `${CURATED_PHOTO}/github-coding.jpg`,
  "jetbrains-student-license": `${CURATED_PHOTO}/github-coding.jpg`,
  "thsrc-university-discount": `${CURATED_PHOTO}/thsrc-train.jpg`,
  "microsoft-365-education": `${CURATED_PHOTO}/student-notes.jpg`,
  "apple-education-store": `${MERCHANT_PHOTO}/laptop.jpg`,
  "spotify-premium-student": `${CURATED_PHOTO}/headphones.jpg`,
  "apple-music-student": `${CURATED_PHOTO}/headphones.jpg`,
  "adobe-cc-student": `${CURATED_PHOTO}/design-workspace.jpg`,
  "vscinemas-xinyi-student": `${MERCHANT_PHOTO}/cinema.jpg`,
};

function offerText(offer: Offer) {
  return `${offer.titleZh} ${offer.titleEn} ${offer.summaryZh} ${offer.descriptionZh} ${offer.brandNameZh ?? ""} ${offer.discountLabel}`;
}

function photoForOfferText(text: string) {
  if (/高鐵|火車|台鐵|臺鐵/.test(text)) return `${CURATED_PHOTO}/thsrc-train.jpg`;
  if (/電影|影城|威秀|戲院/.test(text)) return `${MERCHANT_PHOTO}/cinema.jpg`;
  if (/spotify|apple music|音樂|耳機/.test(text)) return `${CURATED_PHOTO}/headphones.jpg`;
  if (/github|jetbrains|程式|開發/.test(text)) return `${CURATED_PHOTO}/github-coding.jpg`;
  if (/adobe|設計軟體|creative cloud/i.test(text)) {
    return `${CURATED_PHOTO}/design-workspace.jpg`;
  }
  if (/office|microsoft|微軟/.test(text)) return `${CURATED_PHOTO}/student-notes.jpg`;
  if (/apple 教育|apple education|教育商店/i.test(text)) {
    return `${MERCHANT_PHOTO}/laptop.jpg`;
  }
  if (/咖啡|拿鐵|美式|latte|americano/i.test(text)) return `${MERCHANT_PHOTO}/latte.jpg`;
  if (/奶茶|珍珠|果汁|飲品|手搖/.test(text) || /\b(drink|milk tea)\b/i.test(text)) {
    return `${MERCHANT_PHOTO}/pearl-milk-tea.jpg`;
  }
  if (/蛋餅|早餐|套餐|早午餐|brunch|餐點|美食/.test(text)) {
    return `${MERCHANT_PHOTO}/danbing-set.jpg`;
  }
  if (/洗衣|laundry/i.test(text)) return `${MERCHANT_PHOTO}/laundry.png`;
  if (/youbike|腳踏車|單車|自行車/i.test(text)) return `${MERCHANT_PHOTO}/youbike.jpg`;
  if (/托特|帆布袋|服飾|衣服|tote/i.test(text)) return `${MERCHANT_PHOTO}/tote-bag.jpg`;
  if (/筆電|laptop|電腦/i.test(text)) return `${MERCHANT_PHOTO}/laptop.jpg`;
  return "";
}

export function illustrationForOffer(offer: Offer) {
  if (offer.photoUrl) return offer.photoUrl;
  const mapped = offerPhotos[offer.slug];
  if (mapped) return mapped;
  const photo = photoForOfferText(offerText(offer));
  if (photo) return photo;
  if (offer.brandPhotoUrl) return offer.brandPhotoUrl;
  if (offer.categoryPhotoUrl) return offer.categoryPhotoUrl;
  const category = getCategory(offer.categoryId);
  const slug = offer.categorySlug ?? category?.slug ?? "learning";
  return illustrationForCategorySlug(slug);
}

export function illustrationForCategorySlug(slug: string) {
  return categoryIllustrations[slug] ?? categoryIllustrations.learning;
}

export function isGraphicCover(src: string) {
  return (
    src.includes("/illustrations/") ||
    src.includes("/campus-deal-assets/cards/") ||
    src.includes("/campus-deal-assets/decor/") ||
    src.includes("/campus/fju/stickers/") ||
    src.includes("/campus/fju/photos/logos/") ||
    src.includes("microsoft365")
  );
}

export function iconForCategorySlug(slug: string) {
  return categoryIcons[slug] ?? categoryIcons.learning;
}

export function iconForCategoryName(name: string) {
  return categoryIcons[name] ?? categoryIcons.learning;
}
