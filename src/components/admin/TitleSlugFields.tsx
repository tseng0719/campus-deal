"use client";

import { useState } from "react";
import { Field, inputClass } from "@/components/admin/FormParts";
import { useLocale } from "@/lib/i18n/LocaleProvider";

function toSlug(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function TitleSlugFields({
  titleDefault,
  slugDefault,
  autoSlug,
}: {
  titleDefault: string;
  slugDefault: string;
  autoSlug: boolean;
}) {
  const { locale } = useLocale();
  const en = locale === "en";
  const [title, setTitle] = useState(titleDefault);
  const [slug, setSlug] = useState(slugDefault);
  const [slugTouched, setSlugTouched] = useState(!autoSlug && Boolean(slugDefault));

  return (
    <>
      <Field label={en ? "Offer title" : "優惠標題"} required wide>
        <input
          name="title"
          required
          value={title}
          onChange={(e) => {
            const next = e.target.value;
            setTitle(next);
            if (!slugTouched) {
              const generated = toSlug(next);
              if (generated) setSlug(generated);
            }
          }}
          placeholder={en ? "e.g. Spotify Premium student plan" : "例如：Spotify Premium 學生方案"}
          className={inputClass}
        />
      </Field>
      <Field
        label={en ? "Slug" : "網址代稱（slug）"}
        hint={
          en
            ? "This becomes the URL after /offers/. English titles fill this in automatically. For Chinese titles, enter letters, numbers, and hyphens. Do not change it after creation."
            : "會成為 /offers/後面的網址。英文標題會自動帶入；中文標題請填英數與連字號。建立後請勿任意更改。"
        }
      >
        <input
          name="slug"
          value={slug}
          onChange={(e) => {
            setSlugTouched(true);
            setSlug(e.target.value);
          }}
          placeholder="spotify-student"
          className={inputClass}
        />
      </Field>
    </>
  );
}
