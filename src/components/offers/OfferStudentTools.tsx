"use client";

import { useState } from "react";
import { toggleOfferFavorite, reportPublicOffer } from "@/app/student/member-actions";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { presentText } from "@/lib/i18n/to-english";

const reasons = [
  ["expired", "優惠已過期", "Expired"],
  ["incorrect", "資訊內容錯誤", "Incorrect information"],
  ["link", "官方連結失效", "Official link is broken"],
  ["conditions", "使用條件不符", "Conditions do not match"],
  ["duplicate", "重複資訊", "Duplicate"],
  ["other", "其他問題", "Something else"],
] as const;

export function OfferStudentTools({
  offerId,
  initialSaved,
  contribution,
}: {
  offerId: string;
  initialSaved: boolean;
  contribution?: string;
}) {
  const { locale } = useLocale();
  const en = locale === "en";
  const [saved, setSaved] = useState(initialSaved);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  return (
    <div className="mt-6 space-y-4 text-sm">
      {contribution === "student" ? (
        <p className="text-brand-deep/60">{en ? "Source: student contribution" : "來源：學生投稿"}</p>
      ) : null}
      <button
        type="button"
        aria-pressed={saved}
        disabled={pending}
        className={
          saved
            ? "rounded-full bg-brand-teal px-4 py-2 text-brand-cream transition-colors hover:bg-brand-deep disabled:opacity-70"
            : "rounded-full bg-brand-sage/20 px-4 py-2 text-brand-deep transition-colors hover:bg-brand-mint/50 hover:text-brand-teal disabled:opacity-70"
        }
        onClick={async () => {
          setPending(true);
          const result = await toggleOfferFavorite(offerId);
          setPending(false);
          if (result.error) {
            setMessage(presentText(locale, result.error));
            return;
          }
          setSaved(Boolean(result.favorited));
          setMessage(result.favorited ? (en ? "Saved" : "已收藏") : en ? "Removed" : "已取消收藏");
        }}
      >
        {saved ? (en ? "Saved" : "已收藏") : en ? "Save this offer" : "收藏這則優惠"}
      </button>
      <form
        className="grid gap-2"
        action={async (formData) => {
          const result = await reportPublicOffer(formData);
          setMessage(result.error ? presentText(locale, result.error) : en ? "Report sent." : "已送出回報。");
        }}
      >
        <input type="hidden" name="offer_id" value={offerId} />
        <label>
          {en ? "Report this offer" : "回報這則優惠"}
          <select name="reason_code" className="field-input mt-1">
            {reasons.map(([value, zh, english]) => (
              <option key={value} value={value}>{en ? english : zh}</option>
            ))}
          </select>
        </label>
        <textarea name="detail" rows={2} className="field-input mt-0" placeholder={en ? "Details" : "補充說明"} />
        <input name="proof" type="file" accept="image/jpeg,image/png,image/webp" />
        <button type="submit" className="w-fit rounded-full bg-brand-coral px-4 py-2 font-semibold text-white">{en ? "Send report" : "送出回報"}</button>
      </form>
      {message ? <p className="text-brand-deep/70">{message}</p> : null}
    </div>
  );
}
