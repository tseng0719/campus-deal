"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  signOutStudent,
  unlinkLineAccount,
  updateStudentPassword,
  updateStudentProfile,
} from "@/app/student/member-actions";
import { primaryButton, secondaryButton, StudentHeading } from "@/components/student/StudentUi";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { studentFacingLabel, type StudentStatus } from "@/lib/student-status";

type School = { id: string; nameZh: string; nameEn: string };

const field = "field-input text-sm";

export function ProfileEditor({
  email,
  displayName,
  avatarUrl,
  universityId,
  schools,
  lineLinked = false,
  lineLoginEnabled = false,
  lineFlash,
  studentStatus = "unverified",
  awaitingSync = false,
  demoAccount = false,
}: {
  email: string;
  displayName: string;
  avatarUrl: string;
  universityId: string;
  schools: School[];
  lineLinked?: boolean;
  lineLoginEnabled?: boolean;
  lineFlash?: string;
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
  const [lineMessage, setLineMessage] = useState(() => {
    switch (lineFlash) {
      case "linked":
        return en ? "LINE linked." : "已綁定 LINE。";
      case "not_configured":
        return en ? "LINE notifications are not available yet." : "LINE 通知目前尚未開放。";
      case "state_error":
      case "token_error":
      case "verify_error":
      case "link_error":
        return en ? "LINE linking failed. Please try again." : "LINE 綁定失敗，請再試一次。";
      default:
        return "";
    }
  });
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
      setMessage(result.error);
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
      setPasswordMessage(result.error);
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
                {en ? school.nameEn || school.nameZh : school.nameZh}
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
        {lineLinked || lineLoginEnabled ? (
          <div className="rounded-2xl border border-brand-deep/10 px-4 py-3 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-brand-deep">{en ? "LINE notifications" : "LINE 通知"}</p>
                <p className="mt-1 text-brand-muted">
                  {lineLinked
                    ? en
                      ? "Linked"
                      : "已綁定"
                    : en
                      ? "Get review results and coupon reminders on LINE."
                      : "綁定後可收到審核結果與優惠券到期提醒。"}
                </p>
              </div>
              {lineLinked ? (
                <form
                  action={async () => {
                    const result = await unlinkLineAccount();
                    setLineMessage(result.error ?? (en ? "LINE unlinked." : "已解除 LINE 綁定。"));
                  }}
                >
                  <button type="submit" className={secondaryButton}>
                    {en ? "Unlink" : "解除綁定"}
                  </button>
                </form>
              ) : (
                <a href="/api/line/login" className="rounded-full bg-[#06C755] px-4 py-2 text-sm text-white">
                  {en ? "Link LINE" : "綁定 LINE"}
                </a>
              )}
            </div>
          </div>
        ) : null}
        {lineMessage ? <p className="text-sm text-brand-deep/70">{lineMessage}</p> : null}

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
              <label className="block text-sm">
                {en ? "New password" : "新密碼"}
                <input name="password" type="password" minLength={8} required autoComplete="new-password" className={field} />
              </label>
              <label className="block text-sm">
                {en ? "Confirm password" : "再輸入一次"}
                <input name="confirm" type="password" minLength={8} required autoComplete="new-password" className={field} />
              </label>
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
