"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { syncStudentVerificationStatus } from "@/app/admin/ops-actions";
import { Button } from "@/components/ui/Button";

export function StatusSyncButton({ id }: { id: string }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  return (
    <div className="mt-3 space-y-2">
      <p className="text-sm text-brand-coral">申請狀態與帳號狀態不一致，學生目前還不能領券。</p>
      <Button
        type="button"
        variant="secondary"
        className="px-3 py-1.5 text-xs"
        disabled={pending}
        onClick={() => {
          setPending(true);
          setMessage("");
          const formData = new FormData();
          formData.set("id", id);
          void syncStudentVerificationStatus(formData).then((result) => {
            setPending(false);
            if (result.error) {
              setMessage(result.error);
              return;
            }
            router.refresh();
          });
        }}
      >
        {pending ? "同步中…" : "同步帳號狀態"}
      </Button>
      {message ? <p className="text-xs text-brand-deep/70">{message}</p> : null}
    </div>
  );
}
