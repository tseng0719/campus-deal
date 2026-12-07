"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import type { AdminState } from "@/app/admin/actions";
import { useLocale } from "@/lib/i18n/LocaleProvider";

const initial: AdminState = {};

export function AdminForm({
  action,
  children,
  submitLabel,
}: {
  action: (prev: AdminState, formData: FormData) => Promise<AdminState>;
  children: React.ReactNode;
  submitLabel: string;
}) {
  const [state, formAction, pending] = useActionState(action, initial);
  const { locale } = useLocale();
  return (
    <form action={formAction} className="space-y-4">
      {children}
      {state.error ? (
        <p className="bg-brand-peach/50 px-3 py-2 text-sm">{state.error}</p>
      ) : null}
      {state.success ? (
        <p className="bg-brand-mint/50 px-3 py-2 text-sm">{state.success}</p>
      ) : null}
      <Button type="submit">
        {pending ? (locale === "en" ? "Saving…" : "儲存中…") : submitLabel}
      </Button>
    </form>
  );
}
