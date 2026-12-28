"use client";

import { useState } from "react";
import { demoAccounts } from "@/lib/demo-accounts";
import { useLocale } from "@/lib/i18n/LocaleProvider";

const copy = {
  "zh-TW": {
    title: "公開測試帳號",
    hint: "提供評測與展示使用。點「帶入」會自動填入登入欄，三組帳號密碼相同。",
    password: "密碼",
    fill: "帶入",
    filled: "已帶入",
    roles: {
      student: "學生",
      merchant: "商家",
      admin: "學校管理員（輔仁大學）",
    },
    descriptions: {
      student: "可逛校園優惠與官方優惠、收藏、投稿與回報。校園資源只能投稿自己的學校，全台優惠則交給最高管理員審核。此示範學生已完成驗證，可領取商家優惠券。",
      merchant: "登入後進入商家後台，可管理店家資料、建立與編輯自家優惠、查看審核狀態，並核銷學生出示的優惠券碼。",
      admin: "登入後進入輔仁大學管理後台，可審核本校學生驗證、校級投稿與校級特約優惠，並維護本校校園福利。",
    },
    stepsTitle: "操作說明",
    steps: [
      "選一組帳號按「帶入」，再到登入欄按「登入」。登入後右上角會出現對應入口。",
      "想體驗核銷流程：先用學生帳號領取優惠券並記下核銷碼，登出後改用商家帳號，到「優惠核銷」輸入該碼。",
      "測試結束請按右上角登出，避免下一位使用者沿用你的登入狀態。",
    ],
  },
  en: {
    title: "Public demo accounts",
    hint: "For review and walkthroughs. Click Fill to copy an account into the login form. All three share the same password.",
    password: "Password",
    fill: "Fill",
    filled: "Filled",
    roles: {
      student: "Student",
      merchant: "Merchant",
      admin: "School admin (Fu Jen)",
    },
    descriptions: {
      student: "Browse campus and official deals, save, submit, and report. Campus posts stay with your own school; nationwide posts go to the super admin. This demo student is already verified and can claim merchant coupons.",
      merchant: "Opens the merchant portal. Manage shop details, create and edit your own deals, track review status, and redeem coupon codes shown by students.",
      admin: "Review Fu Jen student verifications and campus partnerships, and maintain Fu Jen campus benefits.",
    },
    stepsTitle: "How to use",
    steps: [
      "Pick an account, click Fill, then log in. The matching portal appears at the top right.",
      "To try redemption: claim a coupon as the student and note its code, then log in as the merchant and enter it on the redemption page.",
      "Log out from the top right when you finish so the next person does not inherit your session.",
    ],
  },
} as const;

export const loginPanel =
  "rounded-2xl border border-brand-deep/15 bg-brand-surface p-5 shadow-[0_6px_20px_-14px_rgba(49,77,69,0.35)] sm:p-6";

export function DemoAccounts() {
  const { locale } = useLocale();
  const t = copy[locale];
  const [selected, setSelected] = useState<string | null>(null);

  function fill(email: string, password: string) {
    const emailInput = document.querySelector<HTMLInputElement>('input[name="email"]');
    const passwordInput = document.querySelector<HTMLInputElement>('input[name="password"]');
    if (emailInput) {
      emailInput.value = email;
      emailInput.dispatchEvent(new Event("input", { bubbles: true }));
    }
    if (passwordInput) {
      passwordInput.value = password;
      passwordInput.dispatchEvent(new Event("input", { bubbles: true }));
    }
    setSelected(email);
    emailInput?.focus();
  }

  return (
    <div className="space-y-5">
      <section className={loginPanel}>
        <h2 className="font-serif text-xl text-brand-deep">{t.title}</h2>
        <p className="mt-1.5 text-sm leading-6 text-brand-muted">{t.hint}</p>

        <ul className="mt-4 space-y-3">
          {demoAccounts.map((account) => {
            const active = selected === account.email;
            return (
              <li
                key={account.email}
                className={`rounded-xl border p-4 transition-colors ${
                  active ? "border-brand-teal/60 bg-brand-sage/15" : "border-brand-deep/10 bg-brand-cream/70"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 text-sm">
                    <p className="text-base font-semibold text-brand-deep">{t.roles[account.role]}</p>
                    <p className="mt-0.5 break-all text-brand-deep/85">{account.email}</p>
                    <p className="text-brand-deep/85">
                      {t.password}
                      {locale === "en" ? ": " : "："}
                      {account.password}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => fill(account.email, account.password)}
                    aria-label={`${t.fill} ${t.roles[account.role]}`}
                    className="shrink-0 rounded-full border border-brand-deep/30 bg-brand-surface px-4 py-1.5 text-sm font-medium text-brand-deep transition-colors hover:bg-brand-deep hover:text-brand-cream"
                  >
                    {active ? t.filled : t.fill}
                  </button>
                </div>
                <p className="mt-3 border-t border-brand-deep/10 pt-2.5 text-sm leading-6 text-brand-muted">
                  {t.descriptions[account.role]}
                </p>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="rounded-2xl border border-brand-deep/10 bg-brand-sage/12 p-5 sm:p-6">
        <h2 className="font-serif text-lg text-brand-deep">{t.stepsTitle}</h2>
        <ol className="mt-3 space-y-2.5 text-sm leading-6 text-brand-deep/85">
          {t.steps.map((step, index) => (
            <li key={step} className="flex gap-3">
              <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-surface text-xs font-semibold text-brand-deep">
                {index + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
