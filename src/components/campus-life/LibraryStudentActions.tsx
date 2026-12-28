"use client";

import Link from "next/link";
import { useState } from "react";
import { reportCampusResource, toggleCampusFavorite } from "@/app/campus-life/actions";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { presentText } from "@/lib/i18n/to-english";
import { workflowError } from "@/lib/roles";
import type { CampusExploreSubcategory } from "@/lib/types";

const copy = {
  "zh-TW": {
    saved: "已加入收藏",
    unsaved: "已取消收藏",
    save: "收藏這個資源",
    savedLabel: "已收藏",
    reportTitle: "回報這則資訊",
    reportReason: "回報原因",
    reportDetail: "補充說明",
    reportSent: "已送出，待管理員查核",
    reportSubmit: "送出回報",
    reasons: ["優惠已過期", "資訊內容錯誤", "官方連結失效", "使用條件不符", "重複資訊", "其他問題"],
    submitTitle: "投稿新的學習資源",
    submitLead: "請附上官方來源。校園資源只能投稿到你就讀的學校。投稿不會立即公開，也不會建立商家或優惠券。",
    submitOther: "這所學校不是你就讀的學校。校園資源只能投稿到自己的學校，或改投全台優惠。",
    topic: "次分類",
    nameZh: "中文名稱",
    nameEn: "英文名稱",
    benefit: "福利內容",
    eligibility: "適用對象",
    conditions: "使用條件",
    howTo: "使用方式",
    source: "官方來源網址",
    submit: "送出審核",
    submitted: "已投稿，待管理員審核後才會公開",
  },
  en: {
    saved: "Saved",
    unsaved: "Removed from saved",
    save: "Save this resource",
    savedLabel: "Saved",
    reportTitle: "Report this information",
    reportReason: "Reason",
    reportDetail: "Details",
    reportSent: "Sent. An admin will check it.",
    reportSubmit: "Send report",
    reasons: ["Expired", "Incorrect information", "Official link is broken", "Conditions do not match", "Duplicate", "Something else"],
    submitTitle: "Suggest a learning resource",
    submitLead:
      "Include an official source. Campus resources can only be submitted for your own school. They stay private until review, and they do not create a shop or a coupon.",
    submitOther: "This is not your school. Campus resources can only be posted for your own campus, or as a nationwide offer.",
    topic: "Topic",
    nameZh: "Chinese name",
    nameEn: "English name",
    benefit: "What you get",
    eligibility: "Who can use it",
    conditions: "Conditions",
    howTo: "How to use",
    source: "Official source URL",
    submit: "Submit for review",
    submitted: "Submitted. It stays hidden until an admin reviews it.",
  },
} as const;

const actionErrors: Record<string, string> = {
  "請先以學生身分登入": "Sign in with a student account first",
  "只有學生帳號可以收藏、投稿或回報": "Only student accounts can save, submit, or report",
  "請先登入": "Please sign in",
  "請填寫資源名稱與官方來源網址": "Add the resource name and an official URL",
  "請填寫回報說明": "Add a short note about what changed",
  "請先在會員資料設定就讀學校，才能投稿校園資源": "Set your school in your profile before submitting a campus resource",
  "無法送出投稿": "Could not submit this resource",
  "證明圖片請使用 JPG、PNG 或 WebP": "Use a JPG, PNG, or WebP proof image",
  "證明圖片需小於 5MB": "The proof image must be under 5MB",
};

function showMessage(message: string, locale: "zh-TW" | "en") {
  if (locale !== "en") return message;
  return actionErrors[message] ?? presentText("en", workflowError(message, true));
}

export function FavoriteButton({
  itemId,
  initialFavorited,
}: {
  itemId: string;
  initialFavorited: boolean;
}) {
  const [favorited, setFavorited] = useState(initialFavorited);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const { locale } = useLocale();
  const t = copy[locale];

  async function onClick() {
    setPending(true);
    const result = await toggleCampusFavorite(itemId);
    setPending(false);
    if (result.error) {
      setMessage(showMessage(result.error, locale));
      return;
    }
    setFavorited(Boolean(result.favorited));
    setMessage(result.favorited ? t.saved : t.unsaved);
  }

  return (
    <div>
      <button
        type="button"
        aria-pressed={favorited}
        disabled={pending}
        onClick={onClick}
        className={
          favorited
            ? "rounded-full bg-brand-teal px-4 py-2 text-sm tracking-wide text-white transition-colors hover:brightness-95 disabled:opacity-70"
            : "rounded-full bg-brand-sage/20 px-4 py-2 text-sm tracking-wide text-brand-deep transition-colors hover:bg-brand-mint/50 hover:text-brand-teal disabled:opacity-70"
        }
      >
        {favorited ? t.savedLabel : t.save}
      </button>
      {message ? <p className="mt-2 text-sm text-[var(--journal-muted)]">{message}</p> : null}
    </div>
  );
}

export function ExpiryReportForm({ itemId }: { itemId: string }) {
  const [message, setMessage] = useState("");
  const { locale } = useLocale();
  const t = copy[locale];

  async function onSubmit(formData: FormData) {
    const result = await reportCampusResource(formData);
    setMessage(result.error ? showMessage(result.error, locale) : t.reportSent);
  }

  return (
    <form action={onSubmit} className="mt-4 grid gap-3">
      <input type="hidden" name="item_id" value={itemId} />
      <label className="text-sm">
        {t.reportReason}
        <select name="reason_code" className="field-input mt-1">
          {["expired", "incorrect", "link", "conditions", "duplicate", "other"].map((value, index) => (
            <option key={value} value={value}>{t.reasons[index]}</option>
          ))}
        </select>
      </label>
      <label className="text-sm">
        {t.reportDetail}
        <textarea
          name="detail"
          rows={3}
          className="field-input mt-1"
        />
      </label>
      <input name="proof" type="file" accept="image/jpeg,image/png,image/webp" />
      <button type="submit" className="w-fit rounded-full bg-brand-coral px-4 py-2 text-sm font-semibold text-white">
        {t.reportSubmit}
      </button>
      {message ? <p className="text-sm text-[var(--journal-muted)]">{message}</p> : null}
    </form>
  );
}

export function ResourceSubmissionForm({ ownSchool }: { ownSchool: boolean; subcategories?: CampusExploreSubcategory[] }) {
  const { locale } = useLocale();
  const t = copy[locale];

  return (
    <div className="mt-8 border-t border-[var(--journal-line-soft)] pt-6">
      <h2 className="font-wenkai text-2xl">{t.submitTitle}</h2>
      <p className="mt-2 text-sm text-[var(--journal-muted)]">{ownSchool ? t.submitLead : t.submitOther}</p>
      {ownSchool ? (
        <Link
          href="/student/share?scope=campus"
          className="mt-4 inline-flex rounded-full bg-brand-butter/80 px-4 py-2 text-sm text-brand-deep"
        >
          {t.submit}
        </Link>
      ) : (
        <Link
          href="/student/share"
          className="mt-4 inline-flex rounded-full bg-brand-butter/80 px-4 py-2 text-sm text-brand-deep"
        >
          {locale === "en" ? "Share a nationwide offer" : "改投全台優惠"}
        </Link>
      )}
    </div>
  );
}
