"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import type { AuthState } from "@/app/auth/actions";

type AuthFormProps = {
  action: (prev: AuthState, formData: FormData) => Promise<AuthState>;
  children: React.ReactNode;
  submitLabel: string;
};

const initial: AuthState = {};

export function AuthForm({ action, children, submitLabel }: AuthFormProps) {
  const [state, formAction, pending] = useActionState(action, initial);

  return (
    <form action={formAction} className="mt-8 space-y-4">
      {children}
      {state.error ? (
        <p className="bg-brand-peach/50 px-3 py-2 text-sm text-brand-deep">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p className="bg-brand-mint/50 px-3 py-2 text-sm text-brand-deep">
          {state.success}
        </p>
      ) : null}
      <Button type="submit" className="w-full" >
        {pending ? "處理中…" : submitLabel}
      </Button>
    </form>
  );
}
