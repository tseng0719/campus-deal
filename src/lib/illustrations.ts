import { getCategory } from "@/data/mock";
import type { Offer } from "@/lib/types";

const ASSET = "/campus-deal-assets";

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
  food: `${ASSET}/cards/breakfast.png`,
  fashion: `${ASSET}/cards/coffee.png`,
  leisure: `${ASSET}/cards/coffee.png`,
  tech: `${ASSET}/cards/bookstore.png`,
  travel: `${ASSET}/decor/bicycle.png`,
  life: `${ASSET}/cards/coffee.png`,
  lifestyle: `${ASSET}/cards/coffee.png`,
  learning: `${ASSET}/cards/bookstore.png`,
  health: `${ASSET}/cards/coffee.png`,
  sports: `${ASSET}/cards/breakfast.png`,
};

const MERCHANT_PHOTO = "/offers/merchant";

const merchantOfferPhotos: Record<string, string> = {
  "demo-partner-drink": `${MERCHANT_PHOTO}/pearl-milk-tea.jpg`,
  "demo-partner-review": `${MERCHANT_PHOTO}/danbing-set.jpg`,
  "bean-lab-americano": `${MERCHANT_PHOTO}/latte.jpg`,
  "bean-lab-brunch": `${MERCHANT_PHOTO}/danbing-set.jpg`,
  "linen-days-tote": `${MERCHANT_PHOTO}/tote-bag.jpg`,
  "cinema-wednesday": `${MERCHANT_PHOTO}/cinema.jpg`,
  "cinema-doc": `${MERCHANT_PHOTO}/cinema.jpg`,
  "bytenest-year": `${MERCHANT_PHOTO}/laptop.jpg`,
  "green-ride-month": `${MERCHANT_PHOTO}/youbike.jpg`,
  "daily-wash-dry": `${MERCHANT_PHOTO}/laundry.png`,
};

const merchantCategoryPhotos: Record<string, string> = {
  food: `${MERCHANT_PHOTO}/danbing-set.jpg`,
  fashion: `${MERCHANT_PHOTO}/tote-bag.jpg`,
  leisure: `${MERCHANT_PHOTO}/cinema.jpg`,
  tech: `${MERCHANT_PHOTO}/laptop.jpg`,
  travel: `${MERCHANT_PHOTO}/youbike.jpg`,
  life: `${MERCHANT_PHOTO}/laundry.png`,
  lifestyle: `${MERCHANT_PHOTO}/laundry.png`,
  learning: `${MERCHANT_PHOTO}/laptop.jpg`,
  health: `${MERCHANT_PHOTO}/laundry.png`,
  sports: `${MERCHANT_PHOTO}/youbike.jpg`,
};

function merchantPhotoForOffer(offer: Offer) {
  const mapped = merchantOfferPhotos[offer.slug];
  if (mapped) return mapped;

  const text = `${offer.titleZh} ${offer.summaryZh} ${offer.discountLabel}`;
  if (/咖啡|拿鐵|美式|latte|americano/i.test(text)) {
    return `${MERCHANT_PHOTO}/latte.jpg`;
  }
  if (/飲|奶茶|珍珠|茶|果汁|drink|tea/i.test(text)) {
    return `${MERCHANT_PHOTO}/pearl-milk-tea.jpg`;
  }
  if (/餐|蛋餅|早餐|brunch|套餐/i.test(text)) {
    return `${MERCHANT_PHOTO}/danbing-set.jpg`;
  }

  const category = getCategory(offer.categoryId);
  const slug = offer.categorySlug ?? category?.slug ?? "food";
  return merchantCategoryPhotos[slug] ?? merchantCategoryPhotos.food;
}

export function illustrationForOffer(offer: Offer) {
  if (offer.sourceType === "merchant") {
    return merchantPhotoForOffer(offer);
  }
  const category = getCategory(offer.categoryId);
  const slug = offer.categorySlug ?? category?.slug ?? "tech";
  return categoryIllustrations[slug] ?? categoryIllustrations.tech;
}

export function illustrationForCategorySlug(slug: string) {
  return categoryIllustrations[slug] ?? categoryIllustrations.tech;
}

export function iconForCategorySlug(slug: string) {
  return categoryIcons[slug] ?? categoryIcons.learning;
}

export function iconForCategoryName(name: string) {
  return categoryIcons[name] ?? categoryIcons.learning;
}
