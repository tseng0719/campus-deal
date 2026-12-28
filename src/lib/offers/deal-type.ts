export type DealType = "official_curated" | "merchant_deal" | "campus_partnership";

export function dealTypeOf(sourceType: string | null | undefined, dealType?: string | null): DealType {
  if (sourceType === "admin_curated") return "official_curated";
  return dealType === "campus_partnership" ? "campus_partnership" : "merchant_deal";
}

export function dealTypeLabel(type: DealType, en = false) {
  if (type === "official_curated") return en ? "Official curated" : "官方整理優惠";
  if (type === "campus_partnership") return en ? "Campus partnership" : "校級特約優惠";
  return en ? "Merchant deal" : "一般商家優惠";
}

const offerStatus: Record<string, string> = {
  draft: "草稿",
  pending_review: "審核中",
  pending: "審核中",
  published: "已上架",
  rejected: "未通過",
  expired: "已過期",
  archived: "已下架",
};

export function offerStatusLabel(status: string) {
  return offerStatus[status] ?? status;
}

const merchantStatus: Record<string, string> = {
  draft: "草稿",
  pending: "審核中",
  approved: "已通過",
  rejected: "未通過",
  suspended: "已暫停",
};

export function merchantStatusLabel(status: string | null | undefined) {
  return status ? merchantStatus[status] ?? status : "尚未建立";
}

export function reviewStatusLabel(status: string) {
  if (status === "approved") return "已確認";
  if (status === "rejected") return "未通過";
  return "待確認";
}

export function statusTone(status: string) {
  if (status === "published" || status === "approved" || status === "verified") return "bg-brand-sage/30 text-brand-deep";
  if (status === "rejected" || status === "suspended") return "bg-brand-peach/50 text-brand-deep";
  if (status === "pending" || status === "pending_review") return "bg-brand-butter/60 text-brand-deep";
  return "bg-brand-deep/8 text-brand-muted";
}
