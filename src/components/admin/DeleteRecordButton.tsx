"use client";

import { useLocale } from "@/lib/i18n/LocaleProvider";
import { presentText } from "@/lib/i18n/to-english";

export function DeleteRecordButton({
  action,
  id,
  label,
  confirmText,
}: {
  action: (formData: FormData) => Promise<void>;
  id: string;
  label?: string;
  confirmText: string;
}) {
  const { locale } = useLocale();
  const en = locale === "en";
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!window.confirm(presentText(locale, confirmText))) event.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button type="submit" className="text-sm text-brand-coral underline underline-offset-4">
        {label ? presentText(locale, label) : en ? "Delete" : "刪除"}
      </button>
    </form>
  );
}
