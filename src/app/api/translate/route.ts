import { hasCjk, toEnglish } from "@/lib/i18n/to-english";

const cache = new Map<string, string>();

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  if (!query) return Response.json({ text: "" });
  if (query.length > 800) return Response.json({ text: toEnglish(query) });
  if (!hasCjk(query)) return Response.json({ text: query });

  const local = toEnglish(query);
  if (!hasCjk(local)) return Response.json({ text: local });

  const cached = cache.get(query);
  if (cached) return Response.json({ text: cached });

  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(query)}&langpair=zh-TW|en`;
    const response = await fetch(url, { next: { revalidate: 86400 } });
    const payload = (await response.json()) as { responseData?: { translatedText?: string } };
    const translated = payload.responseData?.translatedText?.trim() ?? "";
    const candidate = translated && translated !== query ? translated : local;
    const text = hasCjk(candidate) ? local : candidate;
    cache.set(query, text);
    return Response.json({ text });
  } catch {
    return Response.json({ text: local });
  }
}
