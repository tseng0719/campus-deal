"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { syncStudentVerificationStatus } from "@/app/admin/ops-actions";
import { Button } from "@/components/ui/Button";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { presentText } from "@/lib/i18n/to-english";

export function StatusSyncButton({ id }: { id: string }) {
  const router = useRouter();
  const { locale } = useLocale();
  const en = locale === "en";
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  return (
    <div className="mt-3 space-y-2">
      <p className="text-sm text-brand-coral">
        {en
          ? "The application status and account status do not match. The student cannot claim coupons yet."
          : "申請狀態與帳號狀態不一致，學生目前還不能領券。"}
      </p>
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
              setMessage(presentText(locale, result.error));
              return;
            }
            router.refresh();
          });
        }}
      >
        {pending ? (en ? "Syncing…" : "同步中…") : en ? "Sync account status" : "同步帳號狀態"}
      </Button>
      {message ? <p className="text-xs text-brand-deep/70">{message}</p> : null}
    </div>
  );
}
