import type { Locale } from "@/lib/i18n/config";
import type { OfferSourceType, RedemptionType } from "@/lib/types";

export function sourceLabel(source: OfferSourceType, locale: Locale = "zh-TW") {
  if (locale === "en") {
    return source === "admin_curated" ? "Official" : "Partner";
  }
  return source === "admin_curated" ? "官方資訊" : "合作優惠";
}

export function redemptionLabel(type: RedemptionType, locale: Locale = "zh-TW") {
  if (locale === "en") {
    switch (type) {
      case "external_link":
        return "Official site";
      case "howto":
        return "How to use";
      case "show_student_id":
        return "Student ID";
      case "official_code":
        return "Promo code";
      case "platform_coupon":
        return "Coupon";
    }
  }
  switch (type) {
    case "external_link":
      return "官方網站";
    case "howto":
      return "使用方式";
    case "show_student_id":
      return "學生證";
    case "official_code":
      return "官方優惠碼";
    case "platform_coupon":
      return "領券";
  }
}

export function formatOfferPeriod(
  startsAt: string,
  endsAt?: string | null,
  locale: Locale = "zh-TW",
) {
  if (!endsAt) {
    return locale === "en" ? "Period per official notice" : "期限依官方公告";
  }
  return `${startsAt} — ${endsAt}`;
}
