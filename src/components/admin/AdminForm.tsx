"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import type { AdminState } from "@/app/admin/actions";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { presentText } from "@/lib/i18n/to-english";

const initial: AdminState = {};

export function AdminForm({
  action,
  children,
  submitLabel,
  sticky = false,
  actionsSlot,
}: {
  action: (prev: AdminState, formData: FormData) => Promise<AdminState>;
  children: React.ReactNode;
  submitLabel: string;
  /** Keep the save bar pinned to the bottom of the viewport (long editors). */
  sticky?: boolean;
  /** Extra controls shown beside the save button (e.g. publish status). */
  actionsSlot?: React.ReactNode;
}) {
  const [state, formAction, pending] = useActionState(action, initial);
  const { locale } = useLocale();
  const savingLabel = locale === "en" ? "Saving…" : "儲存中…";

  const messages = (
    <>
      {state.error ? (
        <p role="alert" className="bg-brand-peach/60 px-3 py-2 text-sm text-brand-ink">
          {presentText(locale, state.error)}
        </p>
      ) : null}
      {state.success ? (
        <p role="status" className="bg-brand-mint/60 px-3 py-2 text-sm text-brand-ink">
          {presentText(locale, state.success)}
        </p>
      ) : null}
    </>
  );

  if (!sticky) {
    return (
      <form action={formAction} className="space-y-4">
        {children}
        {messages}
        <Button type="submit">{pending ? savingLabel : presentText(locale, submitLabel)}</Button>
      </form>
    );
  }

  return (
    <form action={formAction} className="space-y-5">
      {children}
      <div className="sticky bottom-0 z-10 -mx-1 space-y-2 border-t-2 border-brand-deep/20 bg-brand-cream/95 px-1 py-3 backdrop-blur">
        {messages}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          {actionsSlot}
          <Button type="submit" className="ml-auto">
            {pending ? savingLabel : presentText(locale, submitLabel)}
          </Button>
        </div>
      </div>
    </form>
  );
}
