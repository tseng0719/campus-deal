"use client";

import { demoAccounts } from "@/lib/demo-accounts";
import { useLocale } from "@/lib/i18n/LocaleProvider";

const copy = {
  "zh-TW": {
    title: "公開測試帳號",
    hint: "提供評測與展示使用。點「帶入」會自動填入下方登入欄。兩組帳號密碼相同。",
    password: "密碼",
    fill: "帶入",
    roles: {
      student: "學生",
      admin: "管理員",
    },
    stepsTitle: "操作說明",
    steps: [
      "先選一組帳號，按「帶入」後再按登入。登入後右上角會出現對應入口。",
      "學生：可逛校園優惠與官方優惠、收藏、投稿與回報。此示範學生已完成驗證，可領取合作商家優惠券。",
      "管理員：登入後進入管理後台，可看儀表板、審核投稿／驗證／商家／合作優惠，並匯出 CSV。",
      "測試結束請按右上角登出，避免下一位使用者沿用你的登入狀態。",
    ],
  },
  en: {
    title: "Public demo accounts",
    hint: "For review and walkthroughs. Use Fill to copy an account into the form below. Both accounts share the same password.",
    password: "Password",
    fill: "Fill",
    roles: {
      student: "Student",
      admin: "Admin",
    },
    stepsTitle: "How to use",
    steps: [
      "Pick an account, click Fill, then log in. The matching portal appears at the top right.",
      "Student: browse campus and official deals, save, submit, and report. This demo student is already verified and can claim partner coupons.",
      "Admin: open the admin portal for the dashboard, reviews, CSV export, and content management.",
      "Log out from the top right when you finish so the next person does not inherit your session.",
    ],
  },
} as const;

export function DemoAccounts() {
  const { locale } = useLocale();
  const t = copy[locale];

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
    emailInput?.focus();
  }

  return (
    <section className="mt-8 space-y-6">
      <div>
        <h2 className="font-serif text-xl text-brand-deep">{t.title}</h2>
        <p className="mt-2 text-sm leading-6 text-brand-deep/65">{t.hint}</p>
      </div>

      <ul className="space-y-3">
        {demoAccounts.map((account) => (
          <li
            key={account.email}
            className="flex flex-col gap-3 border-b border-brand-deep/8 py-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0 text-sm">
              <p className="font-medium text-brand-deep">{t.roles[account.role]}</p>
              <p className="mt-1 break-all text-brand-deep/75">{account.email}</p>
              <p className="text-brand-deep/75">
                {t.password}：{account.password}
              </p>
            </div>
            <button
              type="button"
              onClick={() => fill(account.email, account.password)}
              className="shrink-0 rounded-full bg-brand-deep px-3 py-1.5 text-sm text-brand-cream hover:bg-brand-teal"
            >
              {t.fill}
            </button>
          </li>
        ))}
      </ul>

      <div>
        <h2 className="font-serif text-xl text-brand-deep">{t.stepsTitle}</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-6 text-brand-deep/75">
          {t.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </div>
    </section>
  );
}
