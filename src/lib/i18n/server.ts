import { cookies } from "next/headers";
import { defaultLocale, type Locale } from "@/lib/i18n/config";

export const LOCALE_COOKIE = "campus-deal-locale";

export async function getRequestLocale(): Promise<Locale> {
  const store = await cookies();
  return store.get(LOCALE_COOKIE)?.value === "en" ? "en" : defaultLocale;
}

export function tx(locale: Locale, zh: string, en: string) {
  return locale === "en" ? en : zh;
}
