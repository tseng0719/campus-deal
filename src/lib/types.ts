export type UserRole = "guest" | "student" | "merchant" | "university_admin" | "super_admin";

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

export interface CampusExploreSubcategory {
  id: string;
  categoryId: string;
  slug: string;
  nameZh: string;
  nameEn: string;
  sortOrder: number;
  categorySlug?: string;
}

export type CampusSourceKind =
  | "official_library"
  | "admin_curated"
  | "student_submission";

export type CampusResourceStatus =
  | "active"
  | "limited"
  | "expired"
  | "unverified";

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
  descriptionEn: string;
  address: string;
  lat?: number | null;
  lng?: number | null;
  /** Admin opt-in: show an embedded map on the student deal page. */
  showMap: boolean;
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
  discountLabelEn: string;
  eligibilityZh: string;
  eligibilityEn: string;
  howToUseZh: string;
  howToUseEn: string;
  conditionsZh: string;
  conditionsEn: string;
  summaryEn: string;
  periodNoteZh: string;
  dealKind: CampusDealKind;
  sourceKind: CampusSourceKind;
  resourceStatus: CampusResourceStatus;
  searchText: string;
  status: "draft" | "published" | "archived";
  categorySlug?: string;
  categoryNameZh?: string;
  subcategorySlug?: string;
  subcategoryNameZh?: string;
  subcategoryNameEn?: string;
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
  photoUrl?: string;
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
  summaryEn?: string;
  descriptionZh: string;
  descriptionEn?: string;
  discountLabel: string;
  discountLabelEn?: string;
  originalPrice?: number;
  dealPrice?: number;
  coverTone: "cream" | "mint" | "peach" | "butter" | "teal" | "coral";
  photoUrl?: string;
  brandPhotoUrl?: string;
  categoryPhotoUrl?: string;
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
  dealType?: "official_curated" | "merchant_deal" | "campus_partnership";
  partnershipUnit?: string;
  merchantSlug?: string;
  contributionOrigin?: string;
  providerName?: string;
  sourceUrl?: string;
  redemptionType: RedemptionType;
  eligibilityZh: string;
  eligibilityEn?: string;
  howToUseZh: string;
  howToUseEn?: string;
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
