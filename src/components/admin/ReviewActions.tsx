"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { notifyAdminQueueChanged } from "@/components/admin/AdminQueue";
import { Button } from "@/components/ui/Button";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { presentText } from "@/lib/i18n/to-english";

export function ReviewActions({
  action,
  id,
  approveStatus,
  rejectStatus,
  approveLabel,
  rejectLabel,
  requireRejectNote = false,
  extra,
  hideApprove = false,
}: {
  extra?: Record<string, string>;
  hideApprove?: boolean;
  action: (formData: FormData) => Promise<{ error?: string; ok?: boolean }>;
  id: string;
  approveStatus: string;
  rejectStatus: string;
  approveLabel: string;
  rejectLabel: string;
  requireRejectNote?: boolean;
}) {
  const router = useRouter();
  const { locale } = useLocale();
  const en = locale === "en";
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(status: string) {
    if (requireRejectNote && status === rejectStatus && !note.trim()) {
      setMessage(en ? "Enter a reason before sending this back." : "退回時請填寫原因");
      return;
    }
    setPending(true);
    setMessage("");
    const formData = new FormData();
    formData.set("id", id);
    for (const [key, value] of Object.entries(extra ?? {})) formData.set(key, value);
    formData.set("decision", status);
    formData.set("status", status);
    formData.set("note", note);
    const result = await action(formData);
    setPending(false);
    notifyAdminQueueChanged();
    if (result.error) {
      setMessage(presentText(locale, result.error));
      router.refresh();
      return;
    }
    router.refresh();
  }

  return (
    <div className="space-y-2">
      {requireRejectNote ? (
        <input
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder={en ? "Reason for sending back" : "退回原因"}
          className="w-full border border-brand-deep/15 bg-white px-3 py-2 text-sm"
        />
      ) : null}
      <div className="flex flex-wrap gap-2">
        {hideApprove ? null : (
          <Button type="button" disabled={pending} className="px-3 py-1.5 text-xs" onClick={() => void submit(approveStatus)}>
            {pending ? (en ? "Working…" : "處理中…") : presentText(locale, approveLabel)}
          </Button>
        )}
        <Button
          type="button"
          disabled={pending}
          variant="secondary"
          className="px-3 py-1.5 text-xs"
          onClick={() => void submit(rejectStatus)}
        >
          {presentText(locale, rejectLabel)}
        </Button>
      </div>
      {message ? <p className="text-xs text-brand-deep/70">{message}</p> : null}
    </div>
  );
}
