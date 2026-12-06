import { clsx, type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatDate(date: string, locale = "zh-TW") {
  return new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(date));
}

export function daysUntil(date?: string | null) {
  if (!date) return 0;
  const diff = new Date(date).getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

export function formatDateOrOpen(date?: string | null, locale = "zh-TW") {
  if (!date) return "期限依官方公告";
  return formatDate(date, locale);
}

export function claimProgress(claimed: number, limit: number) {
  if (limit <= 0) return 0;
  return Math.min(100, Math.round((claimed / limit) * 100));
}
