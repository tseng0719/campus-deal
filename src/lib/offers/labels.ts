import type { Locale } from "@/lib/i18n/config";
import type { OfferSourceType, RedemptionType } from "@/lib/types";

export function sourceLabel(source: OfferSourceType, locale: Locale = "zh-TW") {
  if (locale === "en") {
    return source === "admin_curated"
      ? "Official curated info"
      : "Partner merchant deal";
  }
  return source === "admin_curated" ? "官方優惠資訊" : "平台合作優惠";
}

export function redemptionLabel(type: RedemptionType, locale: Locale = "zh-TW") {
  if (locale === "en") {
    switch (type) {
      case "external_link":
        return "Go to official site";
      case "howto":
        return "View how to use";
      case "show_student_id":
        return "Show student ID";
      case "official_code":
        return "View official promo code";
      case "platform_coupon":
        return "Claim coupon";
    }
  }
  switch (type) {
    case "external_link":
      return "前往官方網站";
    case "howto":
      return "查看使用方式";
    case "show_student_id":
      return "出示學生證";
    case "official_code":
      return "查看官方優惠碼";
    case "platform_coupon":
      return "領取優惠券";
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
