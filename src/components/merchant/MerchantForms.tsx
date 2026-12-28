"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  archiveMerchantOffer,
  previewCoupon,
  redeemCoupon,
  resubmitMerchantApplication,
  saveMerchantOffer,
  saveMerchantProfile,
  type CouponPreview,
} from "@/app/merchant/actions";
import { MerchantAddressField } from "@/components/merchant/MerchantAddressField";
import { Button } from "@/components/ui/Button";
import { PhotoField } from "@/components/ui/PhotoField";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { presentText } from "@/lib/i18n/to-english";
import { workflowError } from "@/lib/roles";

type Option = { id: string; name: string };

export type MerchantOfferDraft = {
  id: string;
  dealType: "merchant_deal" | "campus_partnership";
  title: string;
  categoryId: string;
  discountLabel: string;
  startsAt: string;
  endsAt: string;
  stockTotal: number;
  claimCount: number;
  description: string;
  terms: string[];
  partnershipUnit: string;
  schoolIds: string[];
  status: string;
  photoUrl?: string;
};

const merchantErrors: Record<string, string> = {
  "請先登入": "Please sign in",
  "需要商家權限": "Merchant access is required",
  "找不到商家資料": "Shop profile not found",
  "無法儲存商家資料": "Could not save the shop profile",
  "請填寫聯絡人、電話與合作說明": "Fill in the contact name, phone, and partnership note",
  "商家尚未通過合作資格審核，不能建立優惠": "This shop is not approved yet, so offers cannot be created",
  "請選擇優惠類型": "Choose an offer type",
  "請設定活動期限": "Set the offer dates",
  "結束日不能早於開始日": "The end date cannot be before the start date",
  "發放數量需為正整數": "Stock must be a positive whole number",
  "請至少選擇一所適用學校": "Select at least one eligible school",
  "校級特約優惠至少要選擇一所合作學校": "A campus partnership needs at least one partner school",
  "請填寫合作的學校單位": "Enter the partner campus unit",
  "請輸入核銷碼": "Enter a redemption code",
  "找不到這組核銷碼": "Redemption code not found",
  "這張券已核銷或無法使用": "This coupon is already used or cannot be redeemed",
  "這張券已過期": "This coupon has expired",
  "這張券不屬於你的店家": "This coupon does not belong to your shop",
  "照片請使用 JPG、PNG 或 WebP": "Use a JPG, PNG, or WebP photo",
  "照片檔案太大，請換一張較小的照片": "This photo is too large. Try a smaller one",
  "無法讀取這張照片，請改用 JPG、PNG 或 WebP": "This photo could not be read. Use a JPG, PNG, or WebP file",
  "內容已儲存，但照片上傳失敗，請重新編輯並上傳照片": "The details were saved, but the photo upload failed. Edit again and upload the photo",
};

function showMerchantError(message: string, locale: "zh-TW" | "en") {
  if (locale !== "en") return message;
  if (message.startsWith("照片功能尚未啟用")) return "Photo uploads are not enabled yet";
  return merchantErrors[message] ?? presentText("en", workflowError(message, true));
}

function useSubmit() {
  const { locale } = useLocale();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  async function run(task: () => Promise<{ error?: string }>, success: string, onDone?: () => void) {
    setPending(true);
    setMessage("");
    const result = await task();
    setPending(false);
    if (result.error) {
      setMessage(showMerchantError(result.error, locale));
      return;
    }
    setMessage(success);
    onDone?.();
  }
  return { pending, message, run };
}

export function MerchantProfileForm({
  name,
  address,
  description,
  city = "",
  googleSearch = false,
  photoUrl = "",
}: {
  name: string;
  address: string;
  description: string;
  city?: string;
  googleSearch?: boolean;
  photoUrl?: string;
}) {
  const { pending, message, run } = useSubmit();
  const { locale } = useLocale();
  const en = locale === "en";
  const [photo, setPhoto] = useState({ url: photoUrl, version: 0 });
  return (
    <form
      className="mt-8 space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        void run(async () => {
          const result = await saveMerchantProfile(formData);
          if ("photoUrl" in result) setPhoto((value) => ({ url: result.photoUrl ?? "", version: value.version + 1 }));
          return result;
        }, en ? "Saved" : "已儲存");
      }}
    >
      <PhotoField key={photo.version} current={photo.url} label={en ? "Shop photo" : "商家照片"} hint={en ? "Shown on the shop page and merchant list. JPG, PNG, or WebP." : "會顯示在商家頁面與商家列表。支援 JPG、PNG、WebP。"} />
      <label className="block text-sm">
        {en ? "Shop name" : "商家名稱"}
        <input name="name" required defaultValue={name} className="field-input" />
      </label>
      <label className="block text-sm">
        {en ? "City" : "縣市"}
        <input name="city" defaultValue={city} maxLength={40} placeholder={en ? "e.g. New Taipei City" : "例如：新北市"} className="field-input" />
      </label>
      <MerchantAddressField defaultAddress={address} city={city} googleSearch={googleSearch} />
      <label className="block text-sm">
        {en ? "About" : "簡介"}
        <textarea name="description" rows={4} defaultValue={description} className="field-input" />
      </label>
      <Button type="submit" disabled={pending}>{en ? "Save" : "儲存"}</Button>
      {message ? <p role="status" className="text-sm text-brand-deep/70">{message}</p> : null}
    </form>
  );
}

export function MerchantApplicationForm({
  contactName,
  contactPhone,
  note,
  rejected,
}: {
  contactName: string;
  contactPhone: string;
  note: string;
  rejected: boolean;
}) {
  const router = useRouter();
  const { pending, message, run } = useSubmit();
  const { locale } = useLocale();
  const en = locale === "en";
  return (
    <form
      className="mt-4 space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        void run(() => resubmitMerchantApplication(formData), en ? "Application submitted" : "已送出合作申請", () => router.refresh());
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          {en ? "Contact name" : "聯絡人姓名"}
          <input name="contact_name" required maxLength={60} defaultValue={contactName} className="field-input" />
        </label>
        <label className="block text-sm">
          {en ? "Contact phone" : "聯絡電話"}
          <input name="contact_phone" type="tel" required maxLength={40} defaultValue={contactPhone} className="field-input" />
        </label>
      </div>
      <label className="block text-sm">
        {en ? "Partnership note" : "合作申請說明"}
        <textarea name="application_note" rows={3} required maxLength={600} defaultValue={note} className="field-input" />
      </label>
      <Button type="submit" variant="secondary" disabled={pending}>
        {rejected ? (en ? "Resubmit application" : "重新送出申請") : en ? "Update application" : "更新申請資料"}
      </Button>
      {message ? <p role="status" className="text-sm text-brand-deep/70">{message}</p> : null}
    </form>
  );
}

const dealOptions = [
  {
    value: "merchant_deal" as const,
    title: ["一般商家優惠", "Merchant deal"],
    body: ["商家自主提供的學生優惠，由平台統一審核一次。", "A student offer from the shop, reviewed once by the platform."],
  },
  {
    value: "campus_partnership" as const,
    title: ["校級特約優惠", "Campus partnership"],
    body: ["與學校、學生會或校方授權單位正式合作，由各合作學校分別確認。", "A formal partnership with a school, student association, or authorized campus unit, confirmed by each partner school."],
  },
];

export function MerchantOfferForm({
  categories,
  schools,
  draft,
}: {
  categories: Option[];
  schools: Option[];
  draft?: MerchantOfferDraft;
}) {
  const router = useRouter();
  const { pending, message, run } = useSubmit();
  const { locale } = useLocale();
  const en = locale === "en";
  const [dealType, setDealType] = useState(draft?.dealType ?? "merchant_deal");
  const [selected, setSelected] = useState<string[]>(draft?.schoolIds ?? []);
  const [scope, setScope] = useState(draft?.schoolIds.length ? "some" : "all");
  const [search, setSearch] = useState("");
  const [offerId, setOfferId] = useState(draft?.id ?? "");
  const partnership = dealType === "campus_partnership";
  const pickSchools = partnership || scope === "some";
  const visible = schools.filter((school) => {
    const needle = search.trim().toLowerCase();
    if (!needle) return true;
    return school.name.toLowerCase().includes(needle) || presentText(locale, school.name).toLowerCase().includes(needle);
  });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    formData.set("intent", submitter?.value || "submit");
    formData.set("deal_type", dealType);
    formData.set("school_scope", pickSchools ? "some" : "all");
    formData.delete("university_ids");
    if (pickSchools) selected.forEach((id) => formData.append("university_ids", id));
    void run(async () => {
      const result = await saveMerchantOffer(formData);
      if ("offerId" in result && result.offerId) setOfferId(result.offerId);
      return result;
    }, en ? "Saved" : "已儲存", () => {
      router.push("/merchant/offers");
      router.refresh();
    });
  }

  return (
    <form className="mt-8 space-y-5" onSubmit={submit}>
      {offerId ? <input type="hidden" name="offer_id" value={offerId} /> : null}
      <fieldset>
        <legend className="text-sm">{en ? "Offer type" : "優惠類型"}</legend>
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          {dealOptions.map((option) => (
            <label
              key={option.value}
              className={`cursor-pointer border p-3 text-sm ${
                dealType === option.value ? "border-brand-deep bg-brand-sage/20" : "border-brand-deep/15"
              }`}
            >
              <span className="flex items-center gap-2 font-medium text-brand-deep">
                <input
                  type="radio"
                  name="deal_type_choice"
                  checked={dealType === option.value}
                  onChange={() => setDealType(option.value)}
                />
                {option.title[en ? 1 : 0]}
              </span>
              <span className="mt-1 block text-xs leading-5 text-brand-deep/65">{option.body[en ? 1 : 0]}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {partnership ? (
        <label className="block text-sm">
          {en ? "Partner unit" : "合作單位"}
          <input
            name="partnership_unit"
            required
            maxLength={120}
            defaultValue={draft?.partnershipUnit}
            placeholder={en ? "e.g. student association, student affairs office" : "例如：學生會、學務處、系學會"}
            className="field-input"
          />
        </label>
      ) : (
        <fieldset>
          <legend className="text-sm">{en ? "Who can claim" : "適用對象"}</legend>
          <div className="mt-2 flex flex-wrap gap-4 text-sm">
            <label className="flex items-center gap-2">
              <input type="radio" name="scope_choice" checked={scope === "all"} onChange={() => setScope("all")} />
              {en ? "All verified university students" : "所有已驗證的大學生"}
            </label>
            <label className="flex items-center gap-2">
              <input type="radio" name="scope_choice" checked={scope === "some"} onChange={() => setScope("some")} />
              {en ? "Selected schools" : "指定一所或多所學校"}
            </label>
          </div>
        </fieldset>
      )}

      {pickSchools ? (
        <fieldset>
          <legend className="text-sm">
            {partnership ? (en ? "Partner schools" : "合作學校") : en ? "Eligible schools" : "適用學校"}
            {en ? ` (${selected.length} selected)` : `（已選 ${selected.length} 所）`}
          </legend>
          {selected.length ? (
            <div className="mt-2 flex flex-wrap gap-2">
              {selected.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSelected((list) => list.filter((item) => item !== id))}
                  className="bg-brand-sage/30 px-2 py-1 text-xs text-brand-deep"
                  aria-label={`${en ? "Remove" : "移除"} ${presentText(locale, schools.find((school) => school.id === id)?.name) || (en ? "school" : "學校")}`}
                >
                  {presentText(locale, schools.find((school) => school.id === id)?.name) || (en ? "School" : "學校")} ×
                </button>
              ))}
            </div>
          ) : null}
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={en ? "Search schools" : "搜尋學校"}
            aria-label={en ? "Search schools" : "搜尋學校"}
            className="field-input"
          />
          <div className="mt-2 grid max-h-48 gap-1 overflow-y-auto border border-brand-deep/15 p-3 sm:grid-cols-2">
            {visible.map((school) => (
              <label key={school.id} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={selected.includes(school.id)}
                  onChange={(event) =>
                    setSelected((list) =>
                      event.target.checked ? [...list, school.id] : list.filter((item) => item !== school.id),
                    )
                  }
                />
                {presentText(locale, school.name)}
              </label>
            ))}
            {!visible.length ? <p className="text-sm text-brand-deep/55">{en ? "No matching schools" : "找不到符合的學校"}</p> : null}
          </div>
          <p className="mt-2 text-xs leading-5 text-brand-deep/60">
            {partnership
              ? en
                ? "Each school admin confirms the partnership. Only students at confirmed schools can claim."
                : "各校管理員會分別確認合作資格。通過確認的學校，其學生才能領取。"
              : en
                ? "Selecting schools only limits who can claim. It does not mean an official school partnership."
                : "指定適用學校只限制領取對象，不代表取得該校的正式合作認證。"}
          </p>
        </fieldset>
      ) : null}

      <label className="block text-sm">
        {en ? "Offer title" : "優惠標題"}
        <input name="title" required maxLength={120} defaultValue={draft?.title} className="field-input" />
      </label>
      <PhotoField current={draft?.photoUrl} label={en ? "Offer photo" : "商品／優惠照片"} hint={en ? "Students see this photo on the offer card and detail page. JPG, PNG, or WebP." : "學生會在優惠卡片與詳細頁看到這張照片。支援 JPG、PNG、WebP。"} />
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          {en ? "Category" : "分類"}
          <select name="category_id" required defaultValue={draft?.categoryId || categories[0]?.id} className="field-input">
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {presentText(locale, category.name)}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          {en ? "Discount label" : "折扣標示"}
          <input
            name="discount_label"
            required
            maxLength={60}
            defaultValue={draft?.discountLabel}
            placeholder={en ? "e.g. 10% off for students" : "例如：學生 9 折"}
            className="field-input"
          />
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block text-sm">
          {en ? "Start date" : "開始日"}
          <input type="date" name="starts_at" required defaultValue={draft?.startsAt} className="field-input" />
        </label>
        <label className="block text-sm">
          {en ? "End date" : "結束日"}
          <input type="date" name="ends_at" required defaultValue={draft?.endsAt} className="field-input" />
        </label>
        <label className="block text-sm">
          {en ? "Stock" : "發放數量"}
          <input
            type="number"
            name="stock_total"
            min={Math.max(1, draft?.claimCount ?? 0)}
            step={1}
            required
            defaultValue={draft?.stockTotal}
            className="field-input"
          />
        </label>
      </div>
      <label className="block text-sm">
        {en ? "Description" : "活動說明"}
        <textarea name="description" rows={4} required maxLength={2000} defaultValue={draft?.description} className="field-input" />
      </label>
      <label className="block text-sm">
        {en ? "Terms" : "使用條件"}
        <textarea
          name="terms"
          rows={3}
          defaultValue={draft?.terms.join("\n")}
          placeholder={en ? "One item per line, e.g.\nDine-in only\nCannot be combined with other offers" : "每行一項，例如：\n限內用\n不可與其他優惠併用"}
          className="field-input"
        />
      </label>
      <p className="text-sm text-brand-deep/65">
        {partnership
          ? en
            ? "After you submit, each partner school admin reviews it."
            : "送出後由各合作學校的管理員分別審核。"
          : en
            ? "After you submit, the super admin reviews it."
            : "送出後由平台最高管理員審核。"}
        {draft?.status === "published"
          ? en
            ? " Saving unpublishes the offer until it is approved again."
            : "儲存後優惠會先下架，重新審核通過才會再次公開。"
          : ""}
      </p>
      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          value="submit"
          disabled={pending}
          className="rounded-full bg-brand-deep px-5 py-3 text-base font-medium text-brand-cream transition-colors hover:bg-brand-teal disabled:opacity-60"
        >
          {pending ? (en ? "Working…" : "處理中…") : en ? "Submit for review" : "提交審核"}
        </button>
        <button
          type="submit"
          value="draft"
          disabled={pending}
          className="rounded-full bg-brand-sage/25 px-5 py-3 text-base font-medium text-brand-deep transition-colors hover:bg-brand-sage/40 disabled:opacity-60"
        >
          {en ? "Save draft" : "存成草稿"}
        </button>
      </div>
      {message ? <p role="status" className="text-sm text-brand-deep/70">{message}</p> : null}
    </form>
  );
}

export function ArchiveOfferButton({ offerId }: { offerId: string }) {
  const router = useRouter();
  const { pending, message, run } = useSubmit();
  const { locale } = useLocale();
  const en = locale === "en";
  return (
    <span className="inline-flex flex-col gap-1">
      <button
        type="button"
        disabled={pending}
        className="text-left text-sm text-brand-deep/65 underline underline-offset-4 disabled:opacity-60"
        onClick={() => {
          if (!window.confirm(en ? "Unpublish this offer?" : "確定要下架這則優惠嗎？")) return;
          void run(() => archiveMerchantOffer(offerId), "", () => router.refresh());
        }}
      >
        {en ? "Unpublish" : "下架"}
      </button>
      {message ? <span className="text-xs text-brand-deep/70">{message}</span> : null}
    </span>
  );
}

export function MerchantRedeemForm() {
  const router = useRouter();
  const { locale } = useLocale();
  const en = locale === "en";
  const [code, setCode] = useState("");
  const [coupon, setCoupon] = useState<CouponPreview | null>(null);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function check(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    const result = await previewCoupon(code);
    setPending(false);
    setCoupon(result.coupon ?? null);
    if (result.error) setMessage(showMerchantError(result.error, locale));
  }

  async function confirm() {
    if (!coupon) return;
    setPending(true);
    setMessage("");
    const result = await redeemCoupon(coupon.code);
    setPending(false);
    setCoupon(null);
    if (result.error) {
      setMessage(showMerchantError(result.error, locale));
      return;
    }
    setCode("");
    setMessage(`${en ? "Redeemed: " : "核銷完成："}${presentText(locale, coupon.title)}`);
    router.refresh();
  }

  return (
    <div className="mt-8 space-y-4">
      <form className="space-y-4" onSubmit={check}>
        <label className="block text-sm">
          {en ? "Redemption code" : "核銷碼"}
          <input
            name="code"
            required
            value={code}
            autoComplete="off"
            onChange={(event) => {
              setCode(event.target.value.toUpperCase());
              setCoupon(null);
            }}
            placeholder={en ? "Enter the code the student shows" : "輸入學生出示的核銷碼"}
            className="field-input tracking-widest"
          />
        </label>
        <Button type="submit" variant={coupon ? "secondary" : "primary"} disabled={pending} className="w-full">
          {en ? "Look up coupon" : "查詢優惠券"}
        </Button>
      </form>
      {coupon ? (
        <div className="border border-brand-deep/15 bg-brand-mint/20 p-4">
          <p className="font-serif text-lg text-brand-deep">{presentText(locale, coupon.title)}</p>
          <p className="mt-1 text-sm text-brand-deep/70">
            {presentText(locale, coupon.discount_label)} · {en ? "Valid until" : "有效至"}{" "}
            {new Date(coupon.expires_at).toLocaleDateString("sv-SE", { timeZone: "Asia/Taipei" })}
          </p>
          <Button type="button" disabled={pending} onClick={() => void confirm()} className="mt-4 w-full">
            {en ? "Confirm redemption" : "確認核銷"}
          </Button>
        </div>
      ) : null}
      {message ? <p role="status" className="text-sm text-brand-deep/70">{presentText(locale, message)}</p> : null}
    </div>
  );
}
