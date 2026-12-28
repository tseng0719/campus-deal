export type UnreadNotice = {
  id: string;
  target: string;
  titleZh: string;
  titleEn: string;
  bodyZh: string;
  bodyEn: string;
};

export type NoticeRow = {
  id: string;
  kind: string | null;
  href: string | null;
  title_zh: string | null;
  title_en: string | null;
  body_zh: string | null;
  body_en: string | null;
};

export const NOTICE_COLUMNS = "id, kind, href, title_zh, title_en, body_zh, body_en";

export function notificationTarget(kind: string | null, href: string | null) {
  const k = kind ?? "";
  if (k.startsWith("merchant_")) return "/merchant/profile";
  if (k.startsWith("offer_") || k.startsWith("partnership_")) return "/merchant/offers";
  if (k.startsWith("verification_")) return "/student/verification";
  if (k.startsWith("coupon_")) return "/student/coupons";
  if (k.startsWith("submission_")) return "/student/submissions";
  if (k.startsWith("report_")) return "/student/reports";
  const path = (href ?? "").split("?")[0];
  const match = path.match(/^\/(student|merchant)\/[^/]+/);
  return match ? match[0] : "";
}

export function toUnreadNotice(row: NoticeRow): UnreadNotice {
  return {
    id: row.id,
    target: notificationTarget(row.kind, row.href),
    titleZh: row.title_zh ?? "",
    titleEn: row.title_en || row.title_zh || "",
    bodyZh: row.body_zh ?? "",
    bodyEn: row.body_en || row.body_zh || "",
  };
}
