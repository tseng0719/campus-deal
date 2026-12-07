"use client";

import { Button } from "@/components/ui/Button";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export default function AdminAnnouncementsPage() {
  const { locale } = useLocale();
  const en = locale === "en";

  return (
    <div className="max-w-xl">
      <h1 className="font-serif text-3xl text-brand-deep">
        {en ? "Announcements" : "公告管理"}
      </h1>
      <form className="mt-8 space-y-4">
        <label className="block text-sm">
          {en ? "Title" : "標題"}
          <input className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5" />
        </label>
        <label className="block text-sm">
          {en ? "Body" : "內容"}
          <textarea rows={5} className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5" />
        </label>
        <Button type="submit">{en ? "Publish" : "發布公告"}</Button>
      </form>
    </div>
  );
}
