"use client";

import { ContentPhoto } from "@/components/ui/ContentPhoto";
import { useLocale } from "@/lib/i18n/LocaleProvider";

export function AnnouncementBanner({
  title,
  body,
  titleEn,
  bodyEn,
  photoUrl,
}: {
  title: string;
  body: string;
  titleEn: string;
  bodyEn: string;
  photoUrl: string;
}) {
  const { locale } = useLocale();
  const en = locale === "en";
  const heading = en ? titleEn || title : title;
  const text = en ? bodyEn || body : body;
  return (
    <div className="status-banner mb-6 text-sm">
      <p className="font-medium">{heading}</p>
      <p className="mt-1 whitespace-pre-line">{text}</p>
      <ContentPhoto src={photoUrl} alt={heading} className="mt-3 aspect-[16/9] w-full max-w-md" sizes="448px" />
    </div>
  );
}
