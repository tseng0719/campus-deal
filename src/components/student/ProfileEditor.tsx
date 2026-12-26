"use client";

import { useState } from "react";
import {
  signOutStudent,
  unlinkLineAccount,
  updateStudentPassword,
  updateStudentProfile,
} from "@/app/student/member-actions";
import Link from "next/link";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { studentFacingHint, studentFacingLabel, type StudentStatus } from "@/lib/student-status";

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
}) {
  const { locale } = useLocale();
  const en = locale === "en";
  const [message, setMessage] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [lineMessage, setLineMessage] = useState(() => {
    switch (lineFlash) {
      case "linked":
        return en ? "LINE linked." : "已綁定 LINE。";
      case "not_configured":
        return en
          ? "LINE Login is not configured on the server."
          : "伺服器尚未設定 LINE Login。";
      case "state_error":
      case "token_error":
      case "verify_error":
      case "link_error":
        return en ? "LINE linking failed. Please try again." : "LINE 綁定失敗，請再試一次。";
      default:
        return "";
    }
  });

  return (
    <div className="max-w-lg">
      <h1 className="font-serif text-3xl text-brand-deep">{en ? "My profile" : "我的資料"}</h1>
      <p className="mt-2 text-sm text-brand-deep/60">
        {en
          ? "Your school is a personal preference. It does not verify student status."
          : "選擇的學校只用來個人化內容，不代表學生身分已經驗證。"}
      </p>
      <div className={`${studentStatus === "verified" && !awaitingSync ? "status-banner-ok" : ""} status-banner mt-6 text-sm`}>
        <p>
          {en ? "Student status: " : "學生身分："}
          {studentFacingLabel(studentStatus, locale, awaitingSync)}
        </p>
        <p className="mt-1 text-brand-deep/70">{studentFacingHint(studentStatus, locale, awaitingSync)}</p>
        <Link href="/student/verification" className="mt-2 inline-block text-brand-teal">
          {en ? "Student verification →" : "學生驗證 →"}
        </Link>
      </div>
      <form
        className="mt-8 space-y-4"
        action={async (formData) => {
          const result = await updateStudentProfile(formData);
          setMessage(result.error ?? (en ? "Saved." : "已儲存。"));
        }}
      >
        {avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={avatarUrl} alt="" className="h-16 w-16 object-cover" />
        ) : null}
        <label className="block text-sm">
          {en ? "Nickname" : "暱稱"}
          <input name="display_name" required defaultValue={displayName} className={field} />
        </label>
        <label className="block text-sm">
          {en ? "Email" : "註冊信箱"}
          <input value={email} disabled className={`${field} text-brand-deep/60`} />
        </label>
        <label className="block text-sm">
          {en ? "School" : "就讀學校"}
          <select name="university_id" defaultValue={universityId} className={field}>
            <option value="">{en ? "Not set" : "尚未選擇"}</option>
            {schools.map((school) => (
              <option key={school.id} value={school.id}>
                {en ? school.nameEn || school.nameZh : school.nameZh}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          {en ? "Avatar" : "頭像"}
          <input name="avatar" type="file" accept="image/jpeg,image/png,image/webp" className={field} />
        </label>
        <button type="submit" className="bg-brand-teal px-4 py-2 text-sm text-white">
          {en ? "Save profile" : "儲存資料"}
        </button>
        {message ? <p className="text-sm text-brand-deep/70">{message}</p> : null}
      </form>

      <div className="mt-10 space-y-3 border-t border-brand-deep/10 pt-8">
        <h2 className="font-serif text-2xl text-brand-deep">
          {en ? "LINE notifications" : "LINE 通知"}
        </h2>
        <p className="text-sm text-brand-deep/60">
          {en
            ? "Link LINE to receive review results and coupon expiry reminders."
            : "綁定 LINE 後可收到投稿審核結果與優惠券到期提醒。"}
        </p>
        <p className="text-sm text-brand-deep/80">
          {lineLinked
            ? en
              ? "Status: linked"
              : "狀態：已綁定"
            : en
              ? "Status: not linked"
              : "狀態：尚未綁定"}
        </p>
        {lineLinked ? (
          <form
            action={async () => {
              const result = await unlinkLineAccount();
              setLineMessage(
                result.error ?? (en ? "LINE unlinked." : "已解除 LINE 綁定。"),
              );
            }}
          >
            <button type="submit" className="border border-brand-deep/20 px-4 py-2 text-sm">
              {en ? "Unlink LINE" : "解除綁定"}
            </button>
          </form>
        ) : lineLoginEnabled ? (
          <a
            href="/api/line/login"
            className="inline-block bg-[#06C755] px-4 py-2 text-sm text-white"
          >
            {en ? "Link LINE" : "綁定 LINE"}
          </a>
        ) : (
          <p className="text-xs text-brand-deep/55">
            {en
              ? "Ask the operator to set LINE_LOGIN_CHANNEL_ID / SECRET."
              : "請管理員設定 LINE_LOGIN_CHANNEL_ID 與 LINE_LOGIN_CHANNEL_SECRET。"}
          </p>
        )}
        {lineMessage ? <p className="text-sm text-brand-deep/70">{lineMessage}</p> : null}
      </div>

      <form
        className="mt-10 space-y-4 border-t border-brand-deep/10 pt-8"
        action={async (formData) => {
          const result = await updateStudentPassword(formData);
          setPasswordMessage(result.error ?? (en ? "Password updated." : "密碼已更新。"));
        }}
      >
        <h2 className="font-serif text-2xl text-brand-deep">{en ? "Password" : "修改密碼"}</h2>
        <label className="block text-sm">
          {en ? "New password" : "新密碼"}
          <input name="password" type="password" minLength={8} required className={field} />
        </label>
        <label className="block text-sm">
          {en ? "Confirm password" : "再輸入一次"}
          <input name="confirm" type="password" minLength={8} required className={field} />
        </label>
        <button type="submit" className="border border-brand-deep/20 px-4 py-2 text-sm">
          {en ? "Update password" : "更新密碼"}
        </button>
        {passwordMessage ? <p className="text-sm text-brand-deep/70">{passwordMessage}</p> : null}
      </form>

      <form action={signOutStudent} className="mt-8">
        <button type="submit" className="text-sm text-brand-deep/70 underline">
          {en ? "Log out" : "登出帳號"}
        </button>
      </form>
    </div>
  );
}
