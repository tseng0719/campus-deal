import { getCategory } from "@/data/mock";
import type { Offer } from "@/lib/types";

export const categoryIllustrations: Record<string, string> = {
  food: "/illustrations/food.jpg",
  fashion: "/illustrations/fashion.jpg",
  leisure: "/illustrations/leisure.jpg",
  tech: "/illustrations/tech.jpg",
  travel: "/illustrations/travel.jpg",
  life: "/illustrations/life.jpg",
  lifestyle: "/illustrations/life.jpg",
  learning: "/illustrations/learning.jpg",
  health: "/illustrations/life.jpg",
  sports: "/illustrations/leisure.jpg",
};

export function illustrationForOffer(offer: Offer) {
  const category = getCategory(offer.categoryId);
  const slug = offer.categorySlug ?? category?.slug ?? "tech";
  return categoryIllustrations[slug] ?? categoryIllustrations.tech;
}

export function illustrationForCategorySlug(slug: string) {
  return categoryIllustrations[slug] ?? categoryIllustrations.tech;
}
