"use client";

import { useState } from "react";
import {
  signOutStudent,
  updateStudentPassword,
  updateStudentProfile,
} from "@/app/student/member-actions";
import { useLocale } from "@/lib/i18n/LocaleProvider";

type School = { id: string; nameZh: string; nameEn: string };

const field =
  "mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5 text-sm";

export function ProfileEditor({
  email,
  displayName,
  avatarUrl,
  universityId,
  schools,
}: {
  email: string;
  displayName: string;
  avatarUrl: string;
  universityId: string;
  schools: School[];
}) {
  const { locale } = useLocale();
  const en = locale === "en";
  const [message, setMessage] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");

  return (
    <div className="max-w-lg">
      <h1 className="font-serif text-3xl text-brand-deep">{en ? "My profile" : "我的資料"}</h1>
      <p className="mt-2 text-sm text-brand-deep/60">
        {en
          ? "Your school is a personal preference. It does not verify student status."
          : "選擇的學校只用來個人化內容，不代表學生身分已經驗證。"}
      </p>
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
