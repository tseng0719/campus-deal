import { NextRequest } from "next/server";
import { verifyLineWebhookSignature } from "@/lib/line";

type LineEvent = {
  type?: string;
  source?: { userId?: string; type?: string };
  message?: { type?: string; text?: string };
};

/**
 * Messaging API webhook.
 * Binding is done via LINE Login; webhook acknowledges events so LINE does not retry.
 */
export async function POST(request: NextRequest) {
  const raw = await request.text();
  const signature = request.headers.get("x-line-signature");
  if (!verifyLineWebhookSignature(raw, signature)) {
    return Response.json({ error: "Invalid signature" }, { status: 401 });
  }

  try {
    const payload = JSON.parse(raw) as { events?: LineEvent[] };
    // Intentionally no-op beyond ack; keep for future keyword commands.
    void payload.events;
  } catch {
    return Response.json({ error: "Bad JSON" }, { status: 400 });
  }

  return Response.json({ ok: true });
}

export async function GET() {
  return Response.json({ ok: true, service: "line-webhook" });
}
