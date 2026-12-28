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

const offerStatus: Record<string, [string, string]> = {
  draft: ["草稿", "Draft"],
  pending_review: ["審核中", "In review"],
  pending: ["審核中", "In review"],
  published: ["已上架", "Live"],
  rejected: ["未通過", "Rejected"],
  expired: ["已過期", "Expired"],
  archived: ["已下架", "Unpublished"],
};

export function offerStatusLabel(status: string, en = false) {
  const pair = offerStatus[status];
  return pair ? pair[en ? 1 : 0] : status;
}

const merchantStatus: Record<string, [string, string]> = {
  draft: ["草稿", "Draft"],
  pending: ["審核中", "In review"],
  approved: ["已通過", "Approved"],
  rejected: ["未通過", "Rejected"],
  suspended: ["已暫停", "Suspended"],
};

export function merchantStatusLabel(status: string | null | undefined, en = false) {
  if (!status) return en ? "Not created" : "尚未建立";
  const pair = merchantStatus[status];
  return pair ? pair[en ? 1 : 0] : status;
}

export function reviewStatusLabel(status: string, en = false) {
  if (status === "approved") return en ? "Confirmed" : "已確認";
  if (status === "rejected") return en ? "Rejected" : "未通過";
  return en ? "Pending" : "待確認";
}

export function statusTone(status: string) {
  if (status === "published" || status === "approved" || status === "verified") return "bg-brand-sage/30 text-brand-deep";
  if (status === "rejected" || status === "suspended") return "bg-brand-peach/50 text-brand-deep";
  if (status === "pending" || status === "pending_review") return "bg-brand-butter/60 text-brand-deep";
  return "bg-brand-deep/8 text-brand-muted";
}
