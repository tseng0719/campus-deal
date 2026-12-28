const dateTime = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Taipei",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

/** Formats a timestamp as `YYYY-MM-DD HH:mm` in Taiwan time. */
export function formatStudentTime(value: string | null | undefined) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return dateTime.format(date);
}

export function formatStudentDate(value: string | null | undefined) {
  return formatStudentTime(value).slice(0, 10);
}

export function hasPassed(value: string | null | undefined) {
  if (!value) return false;
  const time = new Date(value).getTime();
  return !Number.isNaN(time) && time < Date.now();
}

export function daysLeft(value: string | null | undefined) {
  if (!value) return null;
  const time = new Date(value).getTime();
  if (Number.isNaN(time)) return null;
  return Math.ceil((time - Date.now()) / 86_400_000);
}

/** Coupon reminders carry an internal id used for de-duplication. */
export function cleanNotificationBody(body: string | null | undefined) {
  return (body ?? "")
    .replace(/\s*[（(][0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}[）)]/gi, "")
    .trim();
}
