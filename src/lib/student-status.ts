export type StudentStatus = "unverified" | "pending" | "verified" | "rejected";

export function isStudentStatus(value: string | null | undefined): value is StudentStatus {
  return value === "unverified" || value === "pending" || value === "verified" || value === "rejected";
}

export function resolveStudentStatus(
  profileStatus?: string | null,
  verificationStatus?: string | null,
): StudentStatus {
  if (profileStatus === "verified") return "verified";
  if (verificationStatus === "pending" || profileStatus === "pending") return "pending";
  if (verificationStatus === "verified") return "pending";
  if (verificationStatus === "rejected" || profileStatus === "rejected") return "rejected";
  return "unverified";
}

export function canClaimCoupons(profileStatus?: string | null) {
  return profileStatus === "verified";
}

export function studentStatusLabel(status: StudentStatus, locale: "zh-TW" | "en" = "zh-TW") {
  const labels = {
    unverified: { zh: "尚未驗證", en: "Not verified" },
    pending: { zh: "審核中", en: "In review" },
    verified: { zh: "已驗證", en: "Verified" },
    rejected: { zh: "未通過", en: "Rejected" },
  } as const;
  return locale === "en" ? labels[status].en : labels[status].zh;
}

export function studentFacingLabel(
  status: StudentStatus,
  locale: "zh-TW" | "en" = "zh-TW",
  awaitingSync = false,
) {
  if (awaitingSync) return locale === "en" ? "Approved, syncing" : "已通過，同步中";
  return studentStatusLabel(status, locale);
}

export function studentFacingHint(
  status: StudentStatus,
  locale: "zh-TW" | "en" = "zh-TW",
  awaitingSync = false,
) {
  if (awaitingSync) {
    return locale === "en"
      ? "Your application is approved. Coupon claiming unlocks after the account status finishes syncing."
      : "申請已通過，帳號狀態同步完成後即可領券。";
  }
  return studentStatusHint(status, locale);
}

export function studentStatusHint(status: StudentStatus, locale: "zh-TW" | "en" = "zh-TW") {
  const hints = {
    unverified: {
      zh: "完成學生身分驗證後，才能領取合作商家優惠券。",
      en: "Verify your student status before claiming partner coupons.",
    },
    pending: {
      zh: "申請已送出，管理員審核通過後即可領券。",
      en: "Your application is in review. You can claim coupons after it is approved.",
    },
    verified: {
      zh: "你已完成學生驗證，可以領取合作商家優惠券。",
      en: "Your student status is verified. You can claim partner coupons.",
    },
    rejected: {
      zh: "這次申請未通過，請依退回原因補正後重新提交。",
      en: "This application was rejected. Update the details and submit again.",
    },
  } as const;
  return locale === "en" ? hints[status].en : hints[status].zh;
}
