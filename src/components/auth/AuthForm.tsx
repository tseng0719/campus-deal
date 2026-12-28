"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import type { AuthState } from "@/app/auth/actions";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { presentText } from "@/lib/i18n/to-english";
import { workflowError } from "@/lib/roles";

type AuthFormProps = {
  action: (prev: AuthState, formData: FormData) => Promise<AuthState>;
  children: React.ReactNode;
  submitLabel: string;
};

const initial: AuthState = {};

const authErrors: Record<string, string> = {
  "請輸入電子郵件與密碼": "Enter your email and password",
  "請完整填寫註冊資料": "Fill in the registration form",
  "請完整填寫商家申請資料": "Fill in the merchant application",
  "註冊失敗，請稍後再試": "Sign-up failed. Try again shortly.",
  "註冊成功！請至信箱完成驗證（若專案已啟用），或直接登入。":
    "Account created. Confirm your email if verification is on, or log in.",
  "申請已送出，將由平台統一審核。登入商家後台可查看審核進度，通過後即可建立優惠。":
    "Application sent. Sign in to the merchant portal to track it. You can create offers after approval.",
  "請選擇所屬學校": "Select your school",
  "請選擇有效的學校": "Select a valid school",
  "請完整填寫商家資料、聯絡人與合作說明": "Fill in the shop details, contact person, and proposal",
  "商家申請功能尚未啟用，請稍後再試": "Merchant applications are not open yet",
  "這個電子郵件已經註冊過": "This email is already registered",
  "密碼至少 8 個字元": "Password must be at least 8 characters",
  "密碼必須同時包含英文字母和數字": "Password must contain both letters and numbers",
  "兩次輸入的密碼不一致": "The two passwords do not match",
  "註冊成功！可以直接登入。": "Account created. You can log in now.",
  "註冊成功！請到信箱點擊驗證信，完成後即可登入。": "Account created. Open the confirmation email, then log in.",
  "請輸入電子郵件": "Enter your email",
  "公開測試帳號的密碼固定，無法重設": "The public demo account password is fixed and cannot be reset",
  "寄送次數太多，請稍後再試": "Too many emails. Try again later.",
  "重設信寄送失敗，請稍後再試": "The reset email could not be sent. Try again later.",
  "如果這個電子郵件有註冊，重設密碼的連結已寄出，請到信箱查看。":
    "If this email is registered, a reset link has been sent. Check your inbox.",
  "重設連結已失效，請重新申請": "This reset link has expired. Request a new one.",
  "新密碼不能和舊密碼相同": "The new password must be different from the old one",
  "密碼已更新。": "Password updated.",
  "請先登入會員帳號": "Sign in with a member account first",
  "目前的帳號身分不能申請學校管理員": "This account type cannot apply to be a school admin",
  "公開測試帳號不能申請學校管理員": "The public demo account cannot apply to be a school admin",
  "請完整填寫學校、姓名、單位職稱與聯絡方式": "Fill in the school, name, unit and title, and contact",
  "申請已送出，將由平台最高管理員審核。": "Application sent. The super admin will review it.",
  "Invalid login credentials": "Email or password is incorrect",
  "Email not confirmed": "Confirm your email before logging in",
};

function showAuthText(message: string, locale: "zh-TW" | "en") {
  if (locale !== "en") return message;
  if (authErrors[message]) return authErrors[message];
  if (message.startsWith("帳號已建立，但商家資料寫入失敗：")) {
    return `The account was created, but the shop profile failed to save: ${presentText("en", message.split("：").slice(1).join("："))}`;
  }
  return presentText("en", workflowError(message, true));
}

export function AuthForm({ action, children, submitLabel }: AuthFormProps) {
  const [state, formAction, pending] = useActionState(action, initial);
  const { locale } = useLocale();

  return (
    <form action={formAction} className="mt-8 space-y-4">
      {children}
      {state.error ? (
        <p className="bg-brand-peach/50 px-3 py-2 text-sm text-brand-deep">
          {showAuthText(state.error, locale)}
        </p>
      ) : null}
      {state.success ? (
        <p className="bg-brand-mint/50 px-3 py-2 text-sm text-brand-deep">
          {showAuthText(state.success, locale)}
        </p>
      ) : null}
      <Button type="submit" className="w-full" >
        {pending ? (locale === "en" ? "Working…" : "處理中…") : submitLabel}
      </Button>
    </form>
  );
}
