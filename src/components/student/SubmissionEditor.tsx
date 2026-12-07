"use client";

import { useState } from "react";
import { saveStudentSubmission } from "@/app/student/member-actions";
import { useLocale } from "@/lib/i18n/LocaleProvider";

type Option = { id: string; nameZh: string; nameEn: string };

export type SubmissionDraft = {
  id?: string;
  infoScope: "nationwide" | "campus";
  universityId: string;
  offerCategoryId: string;
  campusCategoryId: string;
  nameZh: string;
  providerName: string;
  summaryZh: string;
  eligibilityZh: string;
  conditionsZh: string;
  howToUseZh: string;
  sourceUrl: string;
  startsOn: string;
  endsOn: string;
  openEnded: boolean;
  extraNote: string;
  proofPath: string;
};

const field = "mt-1 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2 text-sm";

export function ShareIntro() {
  const { locale } = useLocale();
  const en = locale === "en";
  return (
    <>
      <h1 className="font-serif text-3xl text-brand-deep">{en ? "Share a benefit" : "分享福利"}</h1>
      <p className="mt-2 max-w-2xl text-sm text-brand-deep/65">
        {en
          ? "Share a nationwide offer, a nearby shop, a campus benefit, or a learning resource. This does not create a merchant account or a platform coupon. It stays private until an admin approves it."
          : "可以提供全台優惠、校園周邊、學校福利或學習資源。這不是商家合作，也不會發行平台優惠券。送出後需等管理員審核才會公開。"}
      </p>
    </>
  );
}

export function SubmissionEditor({
  draft,
  schools,
  offerCategories,
  campusCategories,
}: {
  draft?: SubmissionDraft;
  schools: Option[];
  offerCategories: Option[];
  campusCategories: Option[];
}) {
  const { locale } = useLocale();
  const en = locale === "en";
  const [scope, setScope] = useState<"nationwide" | "campus">(draft?.infoScope ?? "nationwide");
  const [message, setMessage] = useState("");
  const [done, setDone] = useState(false);

  async function onSubmit(formData: FormData) {
    const result = await saveStudentSubmission(formData);
    if (result.error) {
      setDone(false);
      setMessage(result.error);
      return;
    }
    setDone(true);
    setMessage(
      formData.get("intent") === "draft"
        ? en
          ? "Draft saved."
          : "草稿已儲存。"
        : en
          ? "Submitted. It stays private until an admin approves it."
          : "已送出。管理員審核通過後才會公開。",
    );
  }

  return (
    <form action={onSubmit} className="mt-8 grid max-w-2xl gap-4">
      {draft?.id ? <input type="hidden" name="id" value={draft.id} /> : null}
      <label className="text-sm">
        {en ? "Type" : "資訊類型"}
        <select
          name="info_scope"
          value={scope}
          onChange={(event) => setScope(event.target.value === "campus" ? "campus" : "nationwide")}
          className={field}
        >
          <option value="nationwide">{en ? "Nationwide student offer" : "全台優惠"}</option>
          <option value="campus">{en ? "Campus resource" : "校園專屬資源"}</option>
        </select>
      </label>
      {scope === "campus" ? (
        <label className="text-sm">
          {en ? "School" : "適用學校"}
          <select name="university_id" required defaultValue={draft?.universityId} className={field}>
            <option value="">{en ? "Choose a school" : "請選擇學校"}</option>
            {schools.map((school) => (
              <option key={school.id} value={school.id}>
                {en ? school.nameEn || school.nameZh : school.nameZh}
              </option>
            ))}
          </select>
        </label>
      ) : null}
      <label className="text-sm">
        {en ? "Category" : "資訊分類"}
        {scope === "nationwide" ? (
          <select name="offer_category_id" required defaultValue={draft?.offerCategoryId} className={field}>
            <option value="">{en ? "Choose a category" : "請選擇分類"}</option>
            {offerCategories.map((category) => (
              <option key={category.id} value={category.id}>
                {en ? category.nameEn || category.nameZh : category.nameZh}
              </option>
            ))}
          </select>
        ) : (
          <select name="campus_category_id" required defaultValue={draft?.campusCategoryId} className={field}>
            <option value="">{en ? "Choose a category" : "請選擇分類"}</option>
            {campusCategories.map((category) => (
              <option key={category.id} value={category.id}>
                {en ? category.nameEn || category.nameZh : category.nameZh}
              </option>
            ))}
          </select>
        )}
      </label>
      <label className="text-sm">
        {en ? "Name" : "資訊名稱"}
        <input name="name_zh" required defaultValue={draft?.nameZh} className={field} />
      </label>
      <label className="text-sm">
        {en ? "Provider or shop" : "提供單位／商家名稱"}
        <input name="provider_name" required defaultValue={draft?.providerName} className={field} />
      </label>
      <label className="text-sm">
        {en ? "Benefit or resource" : "優惠或資源內容"}
        <textarea name="summary_zh" required rows={3} defaultValue={draft?.summaryZh} className={field} />
      </label>
      <label className="text-sm">
        {en ? "Who can use it" : "適用對象"}
        <input name="eligibility_zh" required defaultValue={draft?.eligibilityZh} className={field} />
      </label>
      <label className="text-sm">
        {en ? "Conditions" : "使用條件"}
        <textarea name="conditions_zh" required rows={2} defaultValue={draft?.conditionsZh} className={field} />
      </label>
      <label className="text-sm">
        {en ? "How to use" : "使用方式"}
        <textarea name="how_to_use_zh" required rows={2} defaultValue={draft?.howToUseZh} className={field} />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm">
          {en ? "Starts" : "開始日期"}
          <input name="starts_on" type="date" defaultValue={draft?.startsOn} className={field} />
        </label>
        <label className="text-sm">
          {en ? "Ends" : "結束日期"}
          <input name="ends_on" type="date" defaultValue={draft?.endsOn} className={field} />
        </label>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input name="open_ended" type="checkbox" defaultChecked={draft?.openEnded} />
        {en ? "No fixed end date" : "沒有固定期限"}
      </label>
      <label className="text-sm">
        {en ? "Official source URL" : "官方來源網址"}
        <input name="source_url" type="url" defaultValue={draft?.sourceUrl} className={field} />
      </label>
      <label className="text-sm">
        {en ? "Proof image" : "證明圖片"}
        <input name="proof" type="file" accept="image/jpeg,image/png,image/webp" className={field} />
        {draft?.proofPath ? (
          <span className="mt-1 block text-xs text-brand-deep/50">
            {en ? "A proof image is already attached." : "已有證明圖片，可再上傳取代。"}
          </span>
        ) : null}
      </label>
      <label className="text-sm">
        {en ? "Notes" : "補充說明"}
        <textarea name="extra_note" rows={2} defaultValue={draft?.extraNote} className={field} />
      </label>
      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          name="intent"
          value="draft"
          className="border border-brand-deep/20 px-4 py-2 text-sm"
        >
          {en ? "Save draft" : "儲存草稿"}
        </button>
        <button type="submit" name="intent" value="pending" className="bg-brand-teal px-4 py-2 text-sm text-white">
          {en ? "Submit for review" : "送出審核"}
        </button>
      </div>
      {message ? (
        <p className={`text-sm ${done ? "text-brand-teal" : "text-brand-deep/70"}`}>{message}</p>
      ) : null}
    </form>
  );
}
