"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { saveStudentSubmission } from "@/app/student/member-actions";
import { primaryButton, secondaryButton, StudentHeading } from "@/components/student/StudentUi";
import { notifyUnreadChanged } from "@/components/student/UnreadBadge";
import { compressPhoto, PhotoField, setInputFile } from "@/components/ui/PhotoField";
import { CONTENT_PHOTO_TYPES } from "@/lib/content-photo-url";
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
  photoUrl?: string;
};

const field = "field-input mt-1 text-sm";

export function ShareIntro() {
  const { locale } = useLocale();
  const en = locale === "en";
  return (
    <StudentHeading
      title={en ? "Share a benefit" : "分享福利"}
      description={
        en
          ? "Share a nationwide student offer, or a campus resource for your own school. Campus posts go to your school admin."
          : "可分享全台優惠，或投稿自己學校的校園資源。校級投稿只會送到你就讀學校的管理員。"
      }
    />
  );
}

export function SubmissionEditor({
  draft,
  ownSchool,
  offerCategories,
  campusCategories,
}: {
  draft?: SubmissionDraft;
  ownSchool: Option | null;
  offerCategories: Option[];
  campusCategories: Option[];
}) {
  const { locale } = useLocale();
  const en = locale === "en";
  const router = useRouter();
  const [scope, setScope] = useState<"nationwide" | "campus">(draft?.infoScope ?? "nationwide");
  const [openEnded, setOpenEnded] = useState(Boolean(draft?.openEnded));
  const [id, setId] = useState(draft?.id ?? "");
  const [proofPath, setProofPath] = useState(draft?.proofPath ?? "");
  const [photo, setPhoto] = useState({ url: draft?.photoUrl ?? "", version: 0 });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [done, setDone] = useState(false);
  const name = (option: Option) => (en ? option.nameEn || option.nameZh : option.nameZh);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const intent = submitter?.value === "draft" ? "draft" : "pending";
    const formData = new FormData(form);
    formData.set("intent", intent);
    if (id) formData.set("id", id);
    setSaving(true);
    setMessage("");
    const result = await saveStudentSubmission(formData);
    setSaving(false);
    if (result.error || !result.id) {
      if ("id" in result && result.id) {
        setId(result.id);
        setProofPath(result.proofPath ?? "");
      }
      setDone(false);
      setMessage(result.error ?? (en ? "Could not save." : "無法儲存。"));
      return;
    }
    setId(result.id);
    setProofPath(result.proofPath ?? "");
    setPhoto((value) => ({ url: ("photoUrl" in result && result.photoUrl) || "", version: value.version + 1 }));
    const proof = form.elements.namedItem("proof");
    if (proof instanceof HTMLInputElement) proof.value = "";
    setDone(true);
    notifyUnreadChanged();
    if (intent === "pending" && !draft?.id) {
      router.push(`/student/submissions/${result.id}?sent=1`);
      return;
    }
    setMessage(
      intent === "draft"
        ? en
          ? "Draft saved."
          : "草稿已儲存。"
        : en
          ? "Submitted. It stays private until the assigned admin approves it."
          : "已送出。審核通過後才會公開。",
    );
    if (draft?.id) router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 grid max-w-2xl gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="text-sm">
          {en ? "Type" : "資訊類型"}
          <select
            name="info_scope"
            value={scope}
            onChange={(event) => setScope(event.target.value === "campus" ? "campus" : "nationwide")}
            className={field}
          >
            <option value="nationwide">{en ? "Nationwide student offer" : "全台優惠"}</option>
            <option value="campus" disabled={!ownSchool}>
              {en ? "Campus resource" : "校園專屬資源"}
            </option>
          </select>
        </label>
        <label className="text-sm">
          {en ? "Category" : "資訊分類"}
          {scope === "nationwide" ? (
            <select key="offer" name="offer_category_id" required defaultValue={draft?.offerCategoryId} className={field}>
              <option value="">{en ? "Choose a category" : "請選擇分類"}</option>
              {offerCategories.map((category) => (
                <option key={category.id} value={category.id}>
                  {name(category)}
                </option>
              ))}
            </select>
          ) : (
            <select key="campus" name="campus_category_id" required defaultValue={draft?.campusCategoryId} className={field}>
              <option value="">{en ? "Choose a category" : "請選擇分類"}</option>
              {campusCategories.map((category) => (
                <option key={category.id} value={category.id}>
                  {name(category)}
                </option>
              ))}
            </select>
          )}
        </label>
      </div>
      {scope === "campus" ? (
        ownSchool ? (
          <div className="text-sm">
            <p>{en ? "School" : "適用學校"}</p>
            <input type="hidden" name="university_id" value={ownSchool.id} />
            <p className="mt-1 rounded-xl border border-brand-deep/15 bg-brand-surface px-3 py-2.5 text-brand-deep">
              {name(ownSchool)}
            </p>
            <p className="mt-1.5 text-xs leading-5 text-brand-deep/60">
              {en
                ? "Campus posts can only be sent to your own school. Other campuses are not available."
                : "校園資源只能投稿到你就讀的學校，不能改選其他學校。"}
            </p>
          </div>
        ) : (
          <p className="text-sm text-brand-deep/70">
            {en
              ? "Set your school in your profile before submitting a campus resource."
              : "請先在會員資料設定就讀學校，才能投稿校園資源。"}
          </p>
        )
      ) : null}
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="text-sm">
          {en ? "Name" : "資訊名稱"}
          <input name="name_zh" required defaultValue={draft?.nameZh} className={field} />
        </label>
        <label className="text-sm">
          {en ? "Provider or shop" : "提供單位／商家名稱"}
          <input name="provider_name" required defaultValue={draft?.providerName} className={field} />
        </label>
      </div>
      <PhotoField
        key={photo.version}
        current={photo.url}
        label={en ? "Cover photo (optional)" : "封面照片（選填）"}
        hint={en ? "Shown publicly after approval." : "審核通過後會公開顯示在優惠頁面。支援 JPG、PNG、WebP。"}
      />
      <label className="text-sm">
        {en ? "Benefit or resource" : "優惠或資源內容"}
        <textarea name="summary_zh" required rows={2} defaultValue={draft?.summaryZh} className={field} />
      </label>
      <label className="text-sm">
        {en ? "Who can use it" : "適用對象"}
        <input
          name="eligibility_zh"
          required
          defaultValue={draft?.eligibilityZh}
          placeholder={en ? "e.g. University students" : "例如：大專院校在校生"}
          className={field}
        />
      </label>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="text-sm">
          {en ? "Conditions" : "使用條件"}
          <textarea name="conditions_zh" required rows={2} defaultValue={draft?.conditionsZh} className={field} />
        </label>
        <label className="text-sm">
          {en ? "How to use" : "使用方式"}
          <textarea name="how_to_use_zh" required rows={2} defaultValue={draft?.howToUseZh} className={field} />
        </label>
      </div>
      <fieldset className="grid gap-4 rounded-2xl bg-brand-surface/70 p-4">
        <legend className="sr-only">{en ? "Source" : "來源"}</legend>
        <p className="text-sm text-brand-muted">
          {en ? "Add an official link or a proof image." : "請提供官方網址或證明圖片，擇一即可。"}
        </p>
        <label className="text-sm">
          {en ? "Official source URL" : "官方來源網址"}
          <input name="source_url" type="url" placeholder="https://" defaultValue={draft?.sourceUrl} className={field} />
        </label>
        <label className="text-sm">
          {en ? "Proof image" : "證明圖片"}
          <input
            name="proof"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className={field}
            onChange={async (event) => {
              const input = event.currentTarget;
              const file = input.files?.[0];
              if (!file || !CONTENT_PHOTO_TYPES.includes(file.type) || file.size < 700 * 1024) return;
              input.setCustomValidity(en ? "Preparing image…" : "圖片處理中，請稍候");
              try {
                setInputFile(input, await compressPhoto(file));
              } catch {
                // Keep the original file; the server validates it.
              } finally {
                input.setCustomValidity("");
              }
            }}
          />
          {proofPath ? (
            <span className="mt-1 block text-xs text-brand-deep/50">
              {en ? "A proof image is already attached." : "已有證明圖片，可再上傳取代。"}
            </span>
          ) : null}
        </label>
      </fieldset>
      <details
        className="rounded-2xl border border-brand-deep/10 px-4 py-3"
        open={Boolean(draft?.startsOn || draft?.endsOn || draft?.openEnded || draft?.extraNote)}
      >
        <summary className="cursor-pointer text-sm text-brand-deep">
          {en ? "Dates and notes (optional)" : "期限與補充說明（選填）"}
        </summary>
        <div className="mt-4 grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm">
              {en ? "Starts" : "開始日期"}
              <input name="starts_on" type="date" defaultValue={draft?.startsOn} className={field} />
            </label>
            <label className="text-sm">
              {en ? "Ends" : "結束日期"}
              <input name="ends_on" type="date" disabled={openEnded} defaultValue={draft?.endsOn} className={`${field} disabled:opacity-40`} />
            </label>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              name="open_ended"
              type="checkbox"
              checked={openEnded}
              onChange={(event) => setOpenEnded(event.target.checked)}
            />
            {en ? "No fixed end date" : "沒有固定期限"}
          </label>
          <label className="text-sm">
            {en ? "Notes" : "補充說明"}
            <textarea name="extra_note" rows={2} defaultValue={draft?.extraNote} className={field} />
          </label>
        </div>
      </details>
      <div className="flex flex-wrap gap-3">
        <button type="submit" name="intent" value="pending" disabled={saving} className={primaryButton}>
          {saving ? (en ? "Saving…" : "處理中…") : en ? "Submit for review" : "送出審核"}
        </button>
        <button type="submit" name="intent" value="draft" formNoValidate disabled={saving} className={secondaryButton}>
          {en ? "Save draft" : "儲存草稿"}
        </button>
      </div>
      {message ? (
        <p role="status" className={`text-sm ${done ? "text-brand-teal" : "text-brand-coral"}`}>{message}</p>
      ) : null}
    </form>
  );
}
