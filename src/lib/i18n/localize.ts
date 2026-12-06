import type { Locale } from "@/lib/i18n/config";
import type { Category, Merchant, Offer } from "@/lib/types";
import { redemptionLabel, sourceLabel } from "@/lib/offers/labels";

export function pickLocalized(
  locale: Locale,
  zh: string,
  en?: string | null,
) {
  if (locale === "en" && en && en.trim()) return en;
  return zh;
}

const offerEnBySlug: Record<
  string,
  Partial<{
    title: string;
    summary: string;
    description: string;
    eligibility: string;
    howToUse: string;
    region: string;
    terms: string[];
    brand: string;
  }>
> = {
  "apple-education-store": {
    title: "Apple Education Store offer",
    summary: "Eligible university students can shop selected products via the Education Store.",
    description:
      "Eligible university students may receive education pricing on selected Apple products. Available items, prices, and eligibility follow Apple’s official Education Store.",
    eligibility: "Eligible university students (per Apple verification)",
    howToUse: "Go to the Apple Education Store and complete official verification before purchase.",
    region: "Taiwan",
    terms: [
      "Eligibility and products follow Apple’s official notice",
      "Official verification required",
    ],
    brand: "Apple",
  },
  "spotify-premium-student": {
    title: "Spotify Premium Student",
    summary: "Student plan at NT$88 / month",
    description:
      "Spotify Premium Student is listed at NT$88 per month. Official student verification is required; renewal pricing and details follow Spotify’s website.",
    eligibility: "Higher-education students who pass official verification",
    howToUse: "Apply on Spotify’s official page and complete student verification.",
    region: "Taiwan",
    brand: "Spotify",
  },
  "apple-music-student": {
    title: "Apple Music Student plan",
    summary: "Student plan at NT$90 / month",
    description:
      "Apple Music Student is listed at NT$90 per month. Eligibility, bundled services, and renewal details follow Apple’s official notice.",
    eligibility: "Users who meet Apple’s student eligibility",
    howToUse: "Check and apply on the official Apple Music page.",
    region: "Taiwan",
    brand: "Apple",
  },
  "microsoft-365-education": {
    title: "Microsoft 365 Education",
    summary: "Eligible students can use A1 web learning tools for free",
    description:
      "Students at qualifying institutions may use Microsoft Education A1 web tools for free. Apps and eligibility follow Microsoft’s education pages.",
    eligibility: "Students at qualifying educational institutions",
    howToUse: "Use your school account on Microsoft’s student education page to activate.",
    region: "Taiwan",
    brand: "Microsoft",
  },
  "adobe-cc-student": {
    title: "Adobe Creative Cloud student offer",
    summary: "NT$704 / month for the first year (if eligible)",
    description:
      "Eligible users may get Creative Cloud annual membership at NT$704 per month for the first year. Renewal pricing must be confirmed separately. Terms follow Adobe’s official page.",
    eligibility: "Eligible Adobe student / teacher users",
    howToUse: "Review Adobe’s official offer terms and subscribe via the official flow.",
    region: "Taiwan",
    brand: "Adobe",
  },
  "github-student-pack": {
    title: "GitHub Student Developer Pack",
    summary: "Student-only developer tools and learning resources",
    description:
      "GitHub Student Developer Pack provides student developer tools and learning resources. Included benefits may change; follow GitHub Education.",
    eligibility: "Students verified by GitHub Education",
    howToUse: "Apply on the GitHub Education Pack page and complete verification.",
    region: "Global / per official notice",
    brand: "GitHub",
  },
  "thsrc-university-discount": {
    title: "THSRC university student discount",
    summary: "Selected trains: standard reserved seats at 50%, 75%, or 88% fares",
    description:
      "Taiwan High Speed Rail offers university discounts on selected trains for standard reserved seats at 50%, 75%, or 88% fares. Trains, channels, and ID rules follow THSRC’s official notice.",
    eligibility: "University students (per THSRC rules)",
    howToUse: "Buy via official channels and present required student documents.",
    region: "Taiwan",
    brand: "THSRC",
  },
  "vscinemas-xinyi-student": {
    title: "Vieshow Cinemas Xinyi student ticket",
    summary: "Student concession tickets; valid ID required",
    description:
      "Taipei Xinyi Vieshow offers student concession tickets with required ID. Prices and restrictions follow the cinema’s official notice.",
    eligibility: "Students with documents accepted by the cinema",
    howToUse: "Present required ID when purchasing tickets on site.",
    region: "Taipei Xinyi",
    brand: "Vieshow Cinemas",
  },
  "jetbrains-student-license": {
    title: "JetBrains student license",
    summary: "Free selected tools for eligible non-commercial use",
    description:
      "Eligible students and teachers may apply for JetBrains educational licenses for selected tools, non-commercial use only. Products and rules follow JetBrains’ official guide.",
    eligibility: "Students / teachers eligible for JetBrains education licenses",
    howToUse: "Follow JetBrains’ Education application flow from the official help article.",
    region: "Global / per official notice",
    brand: "JetBrains",
  },
  "bean-weekday-latte": {
    title: "Weekday pour-over latte: 2nd cup half off",
    summary: "Show student ID before 14:00 on weekdays for a half-off second latte.",
    description:
      "Great for short study breaks. Present your Campus Deal code and student ID for a half-off second pour-over latte; dessert add-ons at the same table get 10% off.",
    eligibility: "Verified student members",
    howToUse: "Claim a coupon, then show the redemption code at the partner cafe.",
    region: "By eligible campuses",
    brand: "Bean Corner",
  },
  "linen-spring-20": {
    title: "Spring pieces 20% off for students",
    summary: "Selected spring tops and pants at 20% off for student members.",
    brand: "Linen Days",
  },
  "frame-student-night": {
    title: "Student night pair ticket",
    summary: "Wednesday night pair ticket discounted by NT$120.",
    brand: "Frame Cinema",
  },
  "note-lab-year": {
    title: "Study suite annual plan 35% off",
    summary: "Discounted annual plan for notes, scheduling, and reference tools.",
    brand: "Note Lab",
  },
  "ride-weekend": {
    title: "Weekend intercity ride NT$80 off",
    summary: "Fixed discount on selected Friday–Sunday routes.",
    brand: "Campus Ride",
  },
  "soft-wash-pack": {
    title: "3-wash laundry bundle",
    summary: "Save NT$60 on a three-wash bundle for dorm life.",
    brand: "Soft Wash",
  },
  "bean-dessert-club": {
    title: "Seasonal dessert member day 10% off",
    summary: "Student members get 10% off desserts every Tuesday.",
    brand: "Bean Corner",
  },
  "frame-exhibition": {
    title: "Campus joint exhibition early bird",
    summary: "Early-bird ticket NT$50 off, includes a guide booklet.",
    brand: "Frame Cinema",
  },
};

const categoryEn: Record<string, string> = {
  food: "Food & Drink",
  fashion: "Fashion",
  leisure: "Leisure",
  tech: "Tech",
  travel: "Travel",
  life: "Lifestyle",
  lifestyle: "Lifestyle",
  learning: "Learning",
};

const merchantEn: Record<string, { name: string; short: string; description: string }> = {
  "bean-corner": {
    name: "Bean Corner",
    short: "Pour-over coffee and light bites near campus",
    description:
      "Bean Corner focuses on single-origin pour-over and seasonal desserts — a warm corner for studying and hanging out.",
  },
  "linen-days": {
    name: "Linen Days",
    short: "Soft-tone apparel for student wardrobes",
    description:
      "Natural fabrics and neutral colors for everyday student outfits, with seasonal student offers.",
  },
  "frame-cinema": {
    name: "Frame Cinema",
    short: "Indie screenings and student night deals",
    description:
      "Regular indie film nights and campus collaborations with student-friendly pricing.",
  },
  "note-lab": {
    name: "Note Lab",
    short: "Study software and device accessories",
    description:
      "Learning tool subscriptions and accessories to support studying and creating.",
  },
  "campus-ride": {
    name: "Campus Ride",
    short: "Intercity rides and weekend stay discounts",
    description:
      "Connects intercity travel and youth stays for easier trips home and short getaways.",
  },
  "soft-wash": {
    name: "Soft Wash",
    short: "Self-service laundry and daily cleaning",
    description:
      "Campus-area laundry and seasonal cleaning services for everyday dorm life.",
  },
};

const storyEn: Record<string, { title: string; excerpt: string }> = {
  "s-1": {
    title: "A half-off latte outside the library on a rainy day",
    excerpt:
      "Twenty minutes between classes — we edited a report by the window at Bean Corner while the rain kept us focused.",
  },
  "s-2": {
    title: "Club movie night: two tickets, a whole weekend of talk",
    excerpt:
      "After an indie film we talked all the way to late-night snacks. A deal became the start of a gathering.",
  },
  "s-3": {
    title: "Seasonal shopping without impulse: use the student discount slowly",
    excerpt:
      "Linen Days’ neutrals last longer. Buying only two pieces this season made the wardrobe feel better.",
  },
};

export function localizeCategoryName(category: Category, locale: Locale) {
  if (locale === "en") {
    return categoryEn[category.slug] ?? category.nameEn ?? category.nameZh;
  }
  return category.nameZh;
}

export function localizeMerchant(merchant: Merchant, locale: Locale) {
  if (locale !== "en") {
    return {
      name: merchant.nameZh,
      short: merchant.shortDescriptionZh,
      description: merchant.descriptionZh,
    };
  }
  const en = merchantEn[merchant.slug];
  return {
    name: en?.name ?? merchant.nameEn ?? merchant.nameZh,
    short: en?.short ?? merchant.shortDescriptionZh,
    description: en?.description ?? merchant.descriptionZh,
  };
}

export function localizeOffer(offer: Offer, locale: Locale) {
  const en = offerEnBySlug[offer.slug];
  return {
    title: pickLocalized(locale, offer.titleZh, en?.title ?? offer.titleEn),
    summary: pickLocalized(locale, offer.summaryZh, en?.summary),
    description: pickLocalized(locale, offer.descriptionZh, en?.description),
    eligibility: pickLocalized(locale, offer.eligibilityZh, en?.eligibility),
    howToUse: pickLocalized(locale, offer.howToUseZh, en?.howToUse),
    region: pickLocalized(locale, offer.regionNoteZh, en?.region),
    terms:
      locale === "en" && en?.terms?.length ? en.terms : offer.termsZh,
    brand: pickLocalized(locale, offer.brandNameZh ?? "", en?.brand) || offer.brandNameZh,
    source: sourceLabel(offer.sourceType, locale),
    redemption: redemptionLabel(offer.redemptionType, locale),
  };
}

export function localizeStory(
  story: { id: string; titleZh: string; excerptZh: string },
  locale: Locale,
) {
  if (locale !== "en") {
    return { title: story.titleZh, excerpt: story.excerptZh };
  }
  const en = storyEn[story.id];
  return {
    title: en?.title ?? story.titleZh,
    excerpt: en?.excerpt ?? story.excerptZh,
  };
}
