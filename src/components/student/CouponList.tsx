"use client";

import { useLocale } from "@/lib/i18n/LocaleProvider";

const labels: Record<string, { zh: string; en: string }> = {
  claimed: { zh: "可使用", en: "Ready" },
  used: { zh: "已使用", en: "Used" },
  expired: { zh: "已過期", en: "Expired" },
  cancelled: { zh: "已取消", en: "Cancelled" },
};

export function CouponList({
  rows,
}: {
  rows: { id: string; title: string; code: string; status: string; until: string; terms: string }[];
}) {
  const { locale } = useLocale();
  const en = locale === "en";
  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">{en ? "My coupons" : "我的優惠券"}</h1>
      <p className="mt-2 max-w-xl text-sm text-brand-deep/60">
        {en
          ? "Only partner-merchant coupons appear here. Public benefits and student submissions do not need a coupon."
          : "這裡只顯示合作商家的優惠券。公開優惠、校園資源和學生投稿不需要領券。"}
      </p>
      <ul className="mt-8">
        {rows.map((row) => (
          <li key={row.id} className="border-t border-brand-deep/15 py-4">
            <p className="font-serif text-lg">{row.title}</p>
            <p className="mt-1 text-sm">
              {en ? "Code" : "核銷碼"} {row.code}
              {row.until ? ` · ${en ? "Until" : "至"} ${row.until}` : ""}
            </p>
            {row.terms ? <p className="mt-1 text-sm text-brand-deep/60">{row.terms}</p> : null}
            <p className="mt-1 text-sm text-brand-teal">{en ? labels[row.status]?.en : labels[row.status]?.zh || row.status}</p>
          </li>
        ))}
        {!rows.length ? (
          <li className="pt-6 text-sm text-brand-deep/60">
            {en ? "You have not claimed a partner coupon." : "尚未領取合作商家優惠券。"}
          </li>
        ) : null}
      </ul>
    </div>
  );
}
