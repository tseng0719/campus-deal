export type UserRole = "guest" | "student" | "merchant" | "admin";

export type StudentVerificationStatus =
  | "unverified"
  | "pending"
  | "verified"
  | "rejected";

export type MerchantStatus = "pending" | "approved" | "rejected" | "suspended";

export type OfferStatus =
  | "draft"
  | "pending"
  | "approved"
  | "rejected"
  | "published"
  | "expired"
  | "archived";

export type CouponStatus = "claimed" | "used" | "expired" | "cancelled";

export type OfferSourceType = "admin_curated" | "merchant";

export type BrandKind = "public_info" | "partner_merchant";

export type RedemptionType =
  | "external_link"
  | "howto"
  | "show_student_id"
  | "official_code"
  | "platform_coupon";

export interface Category {
  id: string;
  slug: string;
  nameZh: string;
  nameEn: string;
  descriptionZh: string;
  icon: string;
}

export interface University {
  id: string;
  nameZh: string;
  nameEn: string;
  city: string;
  region?: string;
  schoolType?: string;
  emailDomain?: string;
  slug?: string;
  areaLabelZh?: string;
  areaLabelEn?: string;
  exploreOpen?: boolean;
}

export interface CampusExploreCategory {
  id: string;
  slug: string;
  nameZh: string;
  nameEn: string;
  sortOrder: number;
}

export interface CampusExploreArea {
  id: string;
  universityId: string;
  slug: string;
  nameZh: string;
  nameEn: string;
  sortOrder: number;
}

export interface CampusExploreOfficialLink {
  label: string;
  url: string;
}

export type CampusDealKind = "public_info" | "partner";

export interface CampusExploreItem {
  id: string;
  universityId: string;
  categoryId: string;
  areaId?: string | null;
  slug: string;
  nameZh: string;
  nameEn: string;
  summaryZh: string;
  descriptionZh: string;
  address: string;
  lat?: number | null;
  lng?: number | null;
  sourceUrl: string;
  verifiedAt?: string | null;
  openHours: string;
  priceRange: string;
  coverImageUrl: string;
  imageCredit: string;
  galleryUrls: string[];
  officialLinks: CampusExploreOfficialLink[];
  brandNameZh: string;
  discountLabel: string;
  eligibilityZh: string;
  howToUseZh: string;
  periodNoteZh: string;
  dealKind: CampusDealKind;
  searchText: string;
  status: "draft" | "published" | "archived";
  categorySlug?: string;
  categoryNameZh?: string;
  areaSlug?: string;
  areaNameZh?: string;
}

export interface Brand {
  id: string;
  slug: string;
  nameZh: string;
  nameEn: string;
  kind: BrandKind;
  merchantId?: string | null;
  websiteUrl: string;
  shortDescriptionZh: string;
  coverTone: string;
}

export interface Merchant {
  id: string;
  slug: string;
  nameZh: string;
  nameEn: string;
  categoryId: string;
  shortDescriptionZh: string;
  descriptionZh: string;
  address: string;
  city: string;
  coverImage: string;
  logoInitials: string;
  accent: string;
  status: MerchantStatus;
  offerCount: number;
  tags: string[];
}

export interface Offer {
  id: string;
  slug: string;
  merchantId?: string | null;
  brandId?: string | null;
  brandNameZh?: string;
  categoryId: string;
  categoryNameZh?: string;
  categorySlug?: string;
  titleZh: string;
  titleEn: string;
  summaryZh: string;
  descriptionZh: string;
  discountLabel: string;
  originalPrice?: number;
  dealPrice?: number;
  coverTone: "cream" | "mint" | "peach" | "butter" | "teal" | "coral";
  featuredLayout?: "featured" | "horizontal" | "magazine" | "compact";
  startsAt: string;
  endsAt?: string | null;
  claimLimit: number;
  claimedCount: number;
  universityIds: string[];
  status: OfferStatus;
  termsZh: string[];
  isPopular?: boolean;
  isNew?: boolean;
  isExpiringSoon?: boolean;
  sourceType: OfferSourceType;
  sourceUrl?: string;
  redemptionType: RedemptionType;
  eligibilityZh: string;
  howToUseZh: string;
  regionNoteZh: string;
  officialPromoCode?: string | null;
  lastVerifiedAt?: string | null;
  externalClickCount?: number;
}

export interface CampusStory {
  id: string;
  titleZh: string;
  excerptZh: string;
  campus: string;
  author: string;
  tone: "mint" | "peach" | "butter" | "teal";
  publishedAt: string;
}

export interface NavItem {
  href: string;
  labelZh: string;
  labelEn: string;
}
