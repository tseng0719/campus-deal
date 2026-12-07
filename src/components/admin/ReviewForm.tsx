"use client";

import { useState } from "react";
import { reviewCampusSubmission } from "@/app/campus-life/actions";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export function ReviewForm({
  id,
  items,
  offers,
}: {
  id: string;
  items: { id: string; label: string }[];
  offers: { id: string; label: string }[];
}) {
  const [message, setMessage] = useState("");
  const { locale } = useLocale();
  const en = locale === "en";

  async function onSubmit(formData: FormData) {
    const result = await reviewCampusSubmission(formData);
    setMessage(result.error ?? (en ? "Review updated." : "已更新審核結果。"));
  }

  return (
    <form action={onSubmit} className="mt-8 grid max-w-xl gap-3 border-t border-brand-deep/10 pt-6 text-sm">
      <input type="hidden" name="id" value={id} />
      <label>
        {en ? "Review note" : "審核說明"}
        <textarea name="note" rows={3} className="mt-1 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2" />
      </label>
      <label>
        {en ? "Update an existing campus record" : "改為更新既有校園資料"}
        <select name="merge_item_id" className="mt-1 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2">
          <option value="">{en ? "Create a new campus record" : "建立新的校園資料"}</option>
          {items.map((item) => (
            <option key={item.id} value={item.id}>{item.label}</option>
          ))}
        </select>
      </label>
      <label>
        {en ? "Update an existing nationwide offer" : "改為更新既有全台優惠"}
        <select name="merge_offer_id" className="mt-1 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2">
          <option value="">{en ? "Create a new nationwide offer" : "建立新的全台優惠"}</option>
          {offers.map((item) => (
            <option key={item.id} value={item.id}>{item.label}</option>
          ))}
        </select>
      </label>
      <div className="flex flex-wrap gap-3">
        <button name="decision" value="approved" className="bg-brand-teal px-4 py-2 text-white">{en ? "Approve" : "審核通過"}</button>
        <button name="decision" value="revision_required" className="border border-brand-deep/20 px-4 py-2">{en ? "Request revision" : "退回補充"}</button>
        <button name="decision" value="rejected" className="border border-brand-deep/20 px-4 py-2">{en ? "Reject" : "拒絕投稿"}</button>
      </div>
      {message ? <p>{message}</p> : null}
    </form>
  );
}
