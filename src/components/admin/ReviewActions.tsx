"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";

export function ReviewActions({
  action,
  id,
  approveStatus,
  rejectStatus,
  approveLabel,
  rejectLabel,
  requireRejectNote = false,
}: {
  action: (formData: FormData) => Promise<{ error?: string; ok?: boolean }>;
  id: string;
  approveStatus: string;
  rejectStatus: string;
  approveLabel: string;
  rejectLabel: string;
  requireRejectNote?: boolean;
}) {
  const router = useRouter();
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(status: string) {
    if (requireRejectNote && status === rejectStatus && !note.trim()) {
      setMessage("退回時請填寫原因");
      return;
    }
    setPending(true);
    setMessage("");
    const formData = new FormData();
    formData.set("id", id);
    formData.set("decision", status);
    formData.set("status", status);
    formData.set("note", note);
    const result = await action(formData);
    setPending(false);
    if (result.error) {
      setMessage(result.error);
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
          placeholder="退回原因"
          className="w-full border border-brand-deep/15 bg-white px-3 py-2 text-sm"
        />
      ) : null}
      <div className="flex flex-wrap gap-2">
        <Button type="button" className="px-3 py-1.5 text-xs" onClick={() => void submit(approveStatus)}>
          {pending ? "處理中…" : approveLabel}
        </Button>
        <Button
          type="button"
          variant="secondary"
          className="px-3 py-1.5 text-xs"
          onClick={() => void submit(rejectStatus)}
        >
          {rejectLabel}
        </Button>
      </div>
      {message ? <p className="text-xs text-brand-deep/70">{message}</p> : null}
    </div>
  );
}
