"use client";

import { useState } from "react";
import { reviewCampusSubmission } from "@/app/campus-life/actions";
import { notifyAdminQueueChanged } from "@/components/admin/AdminQueue";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { presentText } from "@/lib/i18n/to-english";

export function ReviewForm({ id }: { id: string }) {
  const [message, setMessage] = useState("");
  const { locale } = useLocale();
  const en = locale === "en";

  async function onSubmit(formData: FormData) {
    const result = await reviewCampusSubmission(formData);
    notifyAdminQueueChanged();
    setMessage(result.error ? presentText(locale, result.error) : en ? "Review updated." : "已更新審核結果。");
  }

  return (
    <form action={onSubmit} className="mt-8 grid max-w-xl gap-3 border-t border-brand-deep/10 pt-6 text-sm">
      <input type="hidden" name="id" value={id} />
      <label>
        {en ? "Review note" : "審核說明"}
        <textarea name="note" rows={3} className="field-input mt-1" />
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
