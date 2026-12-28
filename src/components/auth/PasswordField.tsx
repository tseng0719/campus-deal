"use client";

import { useId, useState } from "react";
import { PASSWORD_MIN_LENGTH, passwordProblem } from "@/lib/password-rules";
import { useLocale } from "@/lib/i18n/LocaleProvider";

const inputClass = "field-input";

export function PasswordInput({
  name,
  label,
  autoComplete,
  className = inputClass,
  onChange,
  invalid,
}: {
  name: string;
  label: string;
  autoComplete: "current-password" | "new-password";
  className?: string;
  onChange?: (value: string) => void;
  invalid?: boolean;
}) {
  const { locale } = useLocale();
  const en = locale === "en";
  const id = useId();
  const [visible, setVisible] = useState(false);

  return (
    <div className="text-sm">
      <label htmlFor={id} className="block">
        {label}
      </label>
      <div className="relative mt-1">
        <input
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          required
          autoComplete={autoComplete}
          aria-invalid={invalid || undefined}
          className={className}
          style={{ paddingRight: "3.75rem" }}
          onChange={(event) => onChange?.(event.target.value)}
        />
        <button
          type="button"
          onClick={() => setVisible((value) => !value)}
          aria-pressed={visible}
          aria-controls={id}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-brand-teal"
        >
          {visible ? (en ? "Hide" : "隱藏") : en ? "Show" : "顯示"}
        </button>
      </div>
    </div>
  );
}

/** Password plus confirmation, with the strength rules and a live mismatch hint. */
export function NewPasswordFields({ confirmLabel }: { confirmLabel?: string }) {
  const { locale } = useLocale();
  const en = locale === "en";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const mismatch = confirm.length > 0 && confirm !== password;
  const rules = [
    { ok: password.length >= PASSWORD_MIN_LENGTH, zh: `至少 ${PASSWORD_MIN_LENGTH} 個字元`, en: `At least ${PASSWORD_MIN_LENGTH} characters` },
    { ok: /[A-Za-z]/.test(password), zh: "包含英文字母", en: "Contains a letter" },
    { ok: /[0-9]/.test(password), zh: "包含數字", en: "Contains a number" },
  ];
  const weak = password.length > 0 && passwordProblem(password) !== null;

  return (
    <div className="space-y-3">
      <PasswordInput name="password" label={en ? "Password" : "密碼"} autoComplete="new-password" onChange={setPassword} invalid={weak} />
      <ul className="space-y-1 text-xs" aria-label={en ? "Password requirements" : "密碼規則"}>
        <li className="text-brand-muted">{en ? "Password requirements:" : "密碼規則："}</li>
        {rules.map((rule) => (
          <li key={rule.zh} className={rule.ok ? "text-brand-teal" : "text-brand-muted"}>
            <span aria-hidden>{rule.ok ? "✓" : "○"}</span> {en ? rule.en : rule.zh}
          </li>
        ))}
      </ul>
      <PasswordInput
        name="confirm"
        label={confirmLabel ?? (en ? "Confirm password" : "確認密碼")}
        autoComplete="new-password"
        onChange={setConfirm}
        invalid={mismatch}
      />
      {mismatch ? (
        <p role="alert" className="text-xs text-brand-coral">
          {en ? "The two passwords do not match." : "兩次輸入的密碼不一致。"}
        </p>
      ) : null}
    </div>
  );
}
