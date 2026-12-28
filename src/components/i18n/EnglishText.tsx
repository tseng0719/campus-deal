"use client";

import { useEffect, useState } from "react";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { hasCjk, presentText } from "@/lib/i18n/to-english";

export function EnglishText({
  zh,
  en,
}: {
  zh?: string | null;
  en?: string | null;
}) {
  const { locale } = useLocale();
  const base = presentText(locale, zh, en);
  const [text, setText] = useState(base);

  useEffect(() => {
    setText(base);
    if (locale !== "en" || !hasCjk(zh || en || base)) return;
    const source = (zh || en || "").trim();
    if (!source) return;
    let cancelled = false;
    void fetch(`/api/translate?q=${encodeURIComponent(source)}`)
      .then((response) => response.json())
      .then((payload: { text?: string }) => {
        if (!cancelled && payload.text) setText(payload.text);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [base, en, locale, zh]);

  return <>{locale === "en" ? text : zh || en}</>;
}
