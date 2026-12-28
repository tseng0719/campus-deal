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

function useSubmit() {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  async function run(task: () => Promise<{ error?: string }>, success: string, onDone?: () => void) {
    setPending(true);
    setMessage("");
    const result = await task();
    setPending(false);
    if (result.error) {
      setMessage(result.error);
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
        }, "已儲存");
      }}
    >
      <PhotoField key={photo.version} current={photo.url} label="商家照片" hint="會顯示在商家頁面與商家列表。支援 JPG、PNG、WebP。" />
      <label className="block text-sm">
        商家名稱
        <input name="name" required defaultValue={name} className="field-input" />
      </label>
      <label className="block text-sm">
        縣市
        <input name="city" defaultValue={city} maxLength={40} placeholder="例如：新北市" className="field-input" />
      </label>
      <MerchantAddressField defaultAddress={address} city={city} googleSearch={googleSearch} />
      <label className="block text-sm">
        簡介
        <textarea name="description" rows={4} defaultValue={description} className="field-input" />
      </label>
      <Button type="submit" disabled={pending}>儲存</Button>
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
  return (
    <form
      className="mt-4 space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        void run(() => resubmitMerchantApplication(formData), "已送出合作申請", () => router.refresh());
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          聯絡人姓名
          <input name="contact_name" required maxLength={60} defaultValue={contactName} className="field-input" />
        </label>
        <label className="block text-sm">
          聯絡電話
          <input name="contact_phone" type="tel" required maxLength={40} defaultValue={contactPhone} className="field-input" />
        </label>
      </div>
      <label className="block text-sm">
        合作申請說明
        <textarea name="application_note" rows={3} required maxLength={600} defaultValue={note} className="field-input" />
      </label>
      <Button type="submit" variant="secondary" disabled={pending}>
        {rejected ? "重新送出申請" : "更新申請資料"}
      </Button>
      {message ? <p role="status" className="text-sm text-brand-deep/70">{message}</p> : null}
    </form>
  );
}

const dealOptions = [
  {
    value: "merchant_deal" as const,
    title: "一般商家優惠",
    body: "商家自主提供的學生優惠，由平台統一審核一次。",
  },
  {
    value: "campus_partnership" as const,
    title: "校級特約優惠",
    body: "與學校、學生會或校方授權單位正式合作，由各合作學校分別確認。",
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
  const [dealType, setDealType] = useState(draft?.dealType ?? "merchant_deal");
  const [selected, setSelected] = useState<string[]>(draft?.schoolIds ?? []);
  const [scope, setScope] = useState(draft?.schoolIds.length ? "some" : "all");
  const [search, setSearch] = useState("");
  const [offerId, setOfferId] = useState(draft?.id ?? "");
  const partnership = dealType === "campus_partnership";
  const pickSchools = partnership || scope === "some";
  const visible = schools.filter((school) => school.name.includes(search.trim()));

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
    }, "已儲存", () => {
      router.push("/merchant/offers");
      router.refresh();
    });
  }

  return (
    <form className="mt-8 space-y-5" onSubmit={submit}>
      {offerId ? <input type="hidden" name="offer_id" value={offerId} /> : null}
      <fieldset>
        <legend className="text-sm">優惠類型</legend>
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
                {option.title}
              </span>
              <span className="mt-1 block text-xs leading-5 text-brand-deep/65">{option.body}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {partnership ? (
        <label className="block text-sm">
          合作單位
          <input
            name="partnership_unit"
            required
            maxLength={120}
            defaultValue={draft?.partnershipUnit}
            placeholder="例如：學生會、學務處、系學會"
            className="field-input"
          />
        </label>
      ) : (
        <fieldset>
          <legend className="text-sm">適用對象</legend>
          <div className="mt-2 flex flex-wrap gap-4 text-sm">
            <label className="flex items-center gap-2">
              <input type="radio" name="scope_choice" checked={scope === "all"} onChange={() => setScope("all")} />
              所有已驗證的大學生
            </label>
            <label className="flex items-center gap-2">
              <input type="radio" name="scope_choice" checked={scope === "some"} onChange={() => setScope("some")} />
              指定一所或多所學校
            </label>
          </div>
        </fieldset>
      )}

      {pickSchools ? (
        <fieldset>
          <legend className="text-sm">
            {partnership ? "合作學校" : "適用學校"}（已選 {selected.length} 所）
          </legend>
          {selected.length ? (
            <div className="mt-2 flex flex-wrap gap-2">
              {selected.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSelected((list) => list.filter((item) => item !== id))}
                  className="bg-brand-sage/30 px-2 py-1 text-xs text-brand-deep"
                  aria-label={`移除 ${schools.find((school) => school.id === id)?.name ?? "學校"}`}
                >
                  {schools.find((school) => school.id === id)?.name ?? "學校"} ×
                </button>
              ))}
            </div>
          ) : null}
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="搜尋學校"
            aria-label="搜尋學校"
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
                {school.name}
              </label>
            ))}
            {!visible.length ? <p className="text-sm text-brand-deep/55">找不到符合的學校</p> : null}
          </div>
          <p className="mt-2 text-xs leading-5 text-brand-deep/60">
            {partnership
              ? "各校管理員會分別確認合作資格。通過確認的學校，其學生才能領取。"
              : "指定適用學校只限制領取對象，不代表取得該校的正式合作認證。"}
          </p>
        </fieldset>
      ) : null}

      <label className="block text-sm">
        優惠標題
        <input name="title" required maxLength={120} defaultValue={draft?.title} className="field-input" />
      </label>
      <PhotoField current={draft?.photoUrl} label="商品／優惠照片" hint="學生會在優惠卡片與詳細頁看到這張照片。支援 JPG、PNG、WebP。" />
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          分類
          <select name="category_id" required defaultValue={draft?.categoryId || categories[0]?.id} className="field-input">
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          折扣標示
          <input
            name="discount_label"
            required
            maxLength={60}
            defaultValue={draft?.discountLabel}
            placeholder="例如：學生 9 折"
            className="field-input"
          />
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block text-sm">
          開始日
          <input type="date" name="starts_at" required defaultValue={draft?.startsAt} className="field-input" />
        </label>
        <label className="block text-sm">
          結束日
          <input type="date" name="ends_at" required defaultValue={draft?.endsAt} className="field-input" />
        </label>
        <label className="block text-sm">
          發放數量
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
        活動說明
        <textarea name="description" rows={4} required maxLength={2000} defaultValue={draft?.description} className="field-input" />
      </label>
      <label className="block text-sm">
        使用條件
        <textarea
          name="terms"
          rows={3}
          defaultValue={draft?.terms.join("\n")}
          placeholder={"每行一項，例如：\n限內用\n不可與其他優惠併用"}
          className="field-input"
        />
      </label>
      <p className="text-sm text-brand-deep/65">
        {partnership ? "送出後由各合作學校的管理員分別審核。" : "送出後由平台最高管理員審核。"}
        {draft?.status === "published" ? "儲存後優惠會先下架，重新審核通過才會再次公開。" : ""}
      </p>
      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          value="submit"
          disabled={pending}
          className="rounded-full bg-brand-deep px-5 py-3 text-base font-medium text-brand-cream transition-colors hover:bg-brand-teal disabled:opacity-60"
        >
          {pending ? "處理中…" : "提交審核"}
        </button>
        <button
          type="submit"
          value="draft"
          disabled={pending}
          className="rounded-full bg-brand-sage/25 px-5 py-3 text-base font-medium text-brand-deep transition-colors hover:bg-brand-sage/40 disabled:opacity-60"
        >
          存成草稿
        </button>
      </div>
      {message ? <p role="status" className="text-sm text-brand-deep/70">{message}</p> : null}
    </form>
  );
}

export function ArchiveOfferButton({ offerId }: { offerId: string }) {
  const router = useRouter();
  const { pending, message, run } = useSubmit();
  return (
    <span className="inline-flex flex-col gap-1">
      <button
        type="button"
        disabled={pending}
        className="text-left text-sm text-brand-deep/65 underline underline-offset-4 disabled:opacity-60"
        onClick={() => {
          if (!window.confirm("確定要下架這則優惠嗎？")) return;
          void run(() => archiveMerchantOffer(offerId), "", () => router.refresh());
        }}
      >
        下架
      </button>
      {message ? <span className="text-xs text-brand-deep/70">{message}</span> : null}
    </span>
  );
}

export function MerchantRedeemForm() {
  const router = useRouter();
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
    if (result.error) setMessage(result.error);
  }

  async function confirm() {
    if (!coupon) return;
    setPending(true);
    setMessage("");
    const result = await redeemCoupon(coupon.code);
    setPending(false);
    setCoupon(null);
    if (result.error) {
      setMessage(result.error);
      return;
    }
    setCode("");
    setMessage(`核銷完成：${coupon.title}`);
    router.refresh();
  }

  return (
    <div className="mt-8 space-y-4">
      <form className="space-y-4" onSubmit={check}>
        <label className="block text-sm">
          核銷碼
          <input
            name="code"
            required
            value={code}
            autoComplete="off"
            onChange={(event) => {
              setCode(event.target.value.toUpperCase());
              setCoupon(null);
            }}
            placeholder="輸入學生出示的核銷碼"
            className="field-input tracking-widest"
          />
        </label>
        <Button type="submit" variant={coupon ? "secondary" : "primary"} disabled={pending} className="w-full">
          查詢優惠券
        </Button>
      </form>
      {coupon ? (
        <div className="border border-brand-deep/15 bg-brand-mint/20 p-4">
          <p className="font-serif text-lg text-brand-deep">{coupon.title}</p>
          <p className="mt-1 text-sm text-brand-deep/70">
            {coupon.discount_label} · 有效至{" "}
            {new Date(coupon.expires_at).toLocaleDateString("sv-SE", { timeZone: "Asia/Taipei" })}
          </p>
          <Button type="button" disabled={pending} onClick={() => void confirm()} className="mt-4 w-full">
            確認核銷
          </Button>
        </div>
      ) : null}
      {message ? <p role="status" className="text-sm text-brand-deep/70">{message}</p> : null}
    </div>
  );
}
