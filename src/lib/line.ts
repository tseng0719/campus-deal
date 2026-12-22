import { createHmac, timingSafeEqual } from "crypto";

const LINE_CHANNEL_ACCESS_TOKEN =
  process.env.LINE_CHANNEL_ACCESS_TOKEN?.trim() ?? "";
const LINE_CHANNEL_SECRET = process.env.LINE_CHANNEL_SECRET?.trim() ?? "";
const LINE_LOGIN_CHANNEL_ID = process.env.LINE_LOGIN_CHANNEL_ID?.trim() ?? "";
const LINE_LOGIN_CHANNEL_SECRET =
  process.env.LINE_LOGIN_CHANNEL_SECRET?.trim() ?? "";

export function hasLineMessaging() {
  return Boolean(LINE_CHANNEL_ACCESS_TOKEN);
}

export function hasLineLogin() {
  return Boolean(LINE_LOGIN_CHANNEL_ID && LINE_LOGIN_CHANNEL_SECRET);
}

export function getLineLoginChannelId() {
  return LINE_LOGIN_CHANNEL_ID;
}

export function getLineLoginChannelSecret() {
  return LINE_LOGIN_CHANNEL_SECRET;
}

export function getAppBaseUrl() {
  return (
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
    process.env.APP_URL?.replace(/\/$/, "") ||
    "http://localhost:3000"
  );
}

export function verifyLineWebhookSignature(
  body: string,
  signatureHeader: string | null,
) {
  if (!LINE_CHANNEL_SECRET || !signatureHeader) return false;
  const digest = createHmac("sha256", LINE_CHANNEL_SECRET)
    .update(body)
    .digest("base64");
  try {
    const a = Buffer.from(digest);
    const b = Buffer.from(signatureHeader);
    return a.length === b.length && timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export async function pushLineText(lineUserId: string, text: string) {
  if (!LINE_CHANNEL_ACCESS_TOKEN || !lineUserId.trim() || !text.trim()) {
    return { ok: false as const, skipped: true as const };
  }
  const res = await fetch("https://api.line.me/v2/bot/message/push", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${LINE_CHANNEL_ACCESS_TOKEN}`,
    },
    body: JSON.stringify({
      to: lineUserId,
      messages: [{ type: "text", text: text.slice(0, 4900) }],
    }),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    return {
      ok: false as const,
      skipped: false as const,
      error: detail || `LINE push HTTP ${res.status}`,
    };
  }
  return { ok: true as const, skipped: false as const };
}

export async function pushLineToProfile(
  lineUserId: string | null | undefined,
  title: string,
  body = "",
  href = "",
) {
  if (!lineUserId) return { ok: false as const, skipped: true as const };
  const base = getAppBaseUrl();
  const link = href ? `\n${base}${href.startsWith("/") ? href : `/${href}`}` : "";
  const text = body ? `${title}\n${body}${link}` : `${title}${link}`;
  return pushLineText(lineUserId, text);
}
