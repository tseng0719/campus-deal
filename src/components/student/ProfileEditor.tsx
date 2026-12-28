"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  signOutStudent,
  updateStudentPassword,
  updateStudentProfile,
} from "@/app/student/member-actions";
import { NewPasswordFields } from "@/components/auth/PasswordField";
import { primaryButton, secondaryButton, StudentHeading } from "@/components/student/StudentUi";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { presentText } from "@/lib/i18n/to-english";
import { workflowError } from "@/lib/roles";
import { studentFacingLabel, type StudentStatus } from "@/lib/student-status";

const profileErrors: Record<string, string> = {
  "請先以學生身分登入": "Sign in with a student account first",
  "只有學生帳號可以管理會員資料": "Only student accounts can manage this profile",
  "請先登入": "Please sign in",
  "請填寫暱稱": "Enter a nickname",
  "頭像請使用 JPG、PNG 或 WebP": "Use a JPG, PNG, or WebP avatar",
  "頭像需小於 2MB": "The avatar must be under 2MB",
  "驗證中或已驗證的學生不能自行更換學校": "You cannot change school while verification is pending or approved",
  "無法更新會員資料": "Could not update the profile",
  "公開測試帳號無法修改密碼": "The public demo account password cannot be changed",
  "密碼至少 8 個字元": "Password must be at least 8 characters",
  "密碼必須同時包含英文字母和數字": "Password must contain both letters and numbers",
  "兩次輸入的密碼不一致": "The two passwords do not match",
};

function showProfileError(message: string, en: boolean) {
  if (!en) return message;
  return profileErrors[message] ?? presentText("en", workflowError(message, true));
}

type School = { id: string; nameZh: string; nameEn: string };

const field = "field-input text-sm";

export function ProfileEditor({
  email,
  displayName,
  avatarUrl,
  universityId,
  schools,
  studentStatus = "unverified",
  awaitingSync = false,
  demoAccount = false,
}: {
  email: string;
  displayName: string;
  avatarUrl: string;
  universityId: string;
  schools: School[];
  studentStatus?: StudentStatus;
  awaitingSync?: boolean;
  demoAccount?: boolean;
}) {
  const { locale } = useLocale();
  const en = locale === "en";
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");
  const [preview, setPreview] = useState("");
  const verified = studentStatus === "verified" && !awaitingSync;
  const schoolLocked = studentStatus === "verified" || studentStatus === "pending";
  const avatar = preview || avatarUrl;

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setSaving(true);
    setMessage("");
    const result = await updateStudentProfile(new FormData(form));
    setSaving(false);
    if (result.error) {
      setMessage(showProfileError(result.error, en));
      return;
    }
    const file = form.elements.namedItem("avatar");
    if (file instanceof HTMLInputElement) file.value = "";
    setMessage(en ? "Saved." : "已儲存。");
    router.refresh();
  }

  async function savePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const result = await updateStudentPassword(new FormData(form));
    if (result.error) {
      setPasswordMessage(showProfileError(result.error, en));
      return;
    }
    form.reset();
    setPasswordMessage(en ? "Password updated." : "密碼已更新。");
  }

  return (
    <div className="max-w-lg">
      <StudentHeading title={en ? "My profile" : "我的資料"} />
      <form className="mt-6 space-y-4" onSubmit={saveProfile}>
        <div className="flex items-center gap-4">
          {avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={avatar} alt="" className="h-16 w-16 rounded-full object-cover" />
          ) : (
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-sage/30 font-serif text-2xl text-brand-deep">
              {(displayName || email || "?").slice(0, 1).toUpperCase()}
            </span>
          )}
          <div className="min-w-0 space-y-1">
            <p className="truncate text-sm text-brand-muted">{email}</p>
            <Link
              href="/student/verification"
              className={`page-chip ${verified ? "bg-brand-sage/30" : "bg-brand-peach/50"} text-brand-deep`}
            >
              {en ? "Student status: " : "學生身分："}
              {studentFacingLabel(studentStatus, locale, awaitingSync)}
            </Link>
            <label className="block cursor-pointer text-sm text-brand-teal">
              {en ? "Change avatar" : "更換頭像"}
              <input
                name="avatar"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (preview) URL.revokeObjectURL(preview);
                  setPreview(file ? URL.createObjectURL(file) : "");
                }}
              />
            </label>
          </div>
        </div>
        <label className="block text-sm">
          {en ? "Nickname" : "暱稱"}
          <input name="display_name" required maxLength={40} defaultValue={displayName} className={field} />
        </label>
        <label className="block text-sm">
          {en ? "School" : "就讀學校"}
          <select name="university_id" defaultValue={universityId} disabled={schoolLocked} className={field}>
            <option value="">{en ? "Not set" : "尚未選擇"}</option>
            {schools.map((school) => (
              <option key={school.id} value={school.id}>
                {presentText(en ? "en" : "zh-TW", school.nameZh, school.nameEn)}
              </option>
            ))}
          </select>
          <span className="mt-1 block text-xs text-brand-muted">
            {schoolLocked
              ? en
                ? "Your school is locked while verification is pending or approved."
                : "驗證中或已驗證時，就讀學校會鎖定。"
              : en
                ? "Used to personalize your home page."
                : "用於個人化首頁內容。"}
          </span>
        </label>
        <div className="flex items-center gap-3">
          <button type="submit" disabled={saving} className={primaryButton}>
            {saving ? (en ? "Saving…" : "儲存中…") : en ? "Save profile" : "儲存資料"}
          </button>
          {message ? <p role="status" className="text-sm text-brand-deep/70">{message}</p> : null}
        </div>
      </form>

      <div className="mt-10 space-y-3">
        {demoAccount ? (
          <p className="rounded-2xl border border-brand-deep/10 px-4 py-3 text-sm text-brand-muted">
            {en ? "The public demo account password can't be changed." : "公開測試帳號無法修改密碼。"}
          </p>
        ) : (
          <details className="rounded-2xl border border-brand-deep/10 px-4 py-3">
            <summary className="cursor-pointer text-sm font-semibold text-brand-deep">
              {en ? "Change password" : "修改密碼"}
            </summary>
            <form className="mt-4 space-y-4" onSubmit={savePassword}>
              <NewPasswordFields confirmLabel={en ? "Confirm new password" : "再次輸入新密碼"} />
              <button type="submit" className={secondaryButton}>
                {en ? "Update password" : "更新密碼"}
              </button>
              {passwordMessage ? <p role="status" className="text-sm text-brand-deep/70">{passwordMessage}</p> : null}
            </form>
          </details>
        )}
      </div>

      <form action={signOutStudent} className="mt-8">
        <button type="submit" className="text-sm text-brand-deep/70 underline">
          {en ? "Log out" : "登出帳號"}
        </button>
      </form>
    </div>
  );
}
