"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createMerchantOffer, redeemCoupon, saveMerchantProfile } from "@/app/merchant/actions";
import { Button } from "@/components/ui/Button";

export function MerchantProfileForm({
  name,
  address,
  description,
}: {
  name: string;
  address: string;
  description: string;
}) {
  const [message, setMessage] = useState("");
  return (
    <form
      className="mt-8 space-y-4"
      action={(formData) => {
        void saveMerchantProfile(formData).then((result) => {
          setMessage(result.error || "已儲存");
        });
      }}
    >
      <label className="block text-sm">
        商家名稱
        <input name="name" defaultValue={name} className="field-input" />
      </label>
      <label className="block text-sm">
        地址
        <input name="address" defaultValue={address} className="field-input" />
      </label>
      <label className="block text-sm">
        簡介
        <textarea name="description" rows={4} defaultValue={description} className="field-input" />
      </label>
      <Button type="submit">儲存</Button>
      {message ? <p className="text-sm text-brand-deep/70">{message}</p> : null}
    </form>
  );
}

export function MerchantOfferForm({
  categories,
}: {
  categories: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  return (
    <form
      className="mt-8 space-y-4"
      action={(formData) => {
        void createMerchantOffer(formData).then((result) => {
          if (result.error) {
            setMessage(result.error);
            return;
          }
          router.push("/merchant/offers");
          router.refresh();
        });
      }}
    >
      <label className="block text-sm">
        優惠標題
        <input name="title" required className="field-input" />
      </label>
      <label className="block text-sm">
        分類
        <select name="category_id" required className="field-input">
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm">
        折扣標示
        <input name="discount_label" required className="field-input" />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          開始日
          <input type="date" name="starts_at" required className="field-input" />
        </label>
        <label className="block text-sm">
          結束日
          <input type="date" name="ends_at" required className="field-input" />
        </label>
      </div>
      <label className="block text-sm">
        發放數量
        <input type="number" name="stock_total" min={1} required className="field-input" />
      </label>
      <label className="block text-sm">
        活動說明
        <textarea name="description" rows={4} required className="field-input" />
      </label>
      <Button type="submit">提交審核</Button>
      {message ? <p className="text-sm text-brand-deep/70">{message}</p> : null}
    </form>
  );
}

export function MerchantRedeemForm() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  return (
    <form
      className="mt-8 space-y-4"
      action={(formData) => {
        void redeemCoupon(formData).then((result) => {
          setMessage(result.error || "核銷完成");
          if (!result.error) router.refresh();
        });
      }}
    >
      <label className="block text-sm">
        核銷碼
        <input name="code" required placeholder="例如 CD-8F2K9A" className="field-input tracking-widest" />
      </label>
      <Button type="submit" className="w-full">
        確認核銷
      </Button>
      {message ? <p className="text-sm text-brand-deep/70">{message}</p> : null}
    </form>
  );
}
