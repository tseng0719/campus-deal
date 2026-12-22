import { NextRequest } from "next/server";
import { pushLineToProfile } from "@/lib/line";
import {
  createServiceClient,
  hasServiceRoleKey,
} from "@/lib/supabase/admin";

/**
 * Secure with `Authorization: Bearer $CRON_SECRET`.
 * Requires SUPABASE_SERVICE_ROLE_KEY (or SUPABASE_SECRET_KEY) for RPC + reads.
 */
export async function POST(request: NextRequest) {
  const secret = process.env.CRON_SECRET?.trim();
  const auth = request.headers.get("authorization") ?? "";
  const vercelCron = request.headers.get("x-vercel-cron") === "1";
  const authorized =
    (secret && auth === `Bearer ${secret}`) ||
    (vercelCron && Boolean(process.env.VERCEL));
  if (!authorized) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!hasServiceRoleKey()) {
    return Response.json(
      { error: "SUPABASE_SERVICE_ROLE_KEY is not configured" },
      { status: 503 },
    );
  }

  const supabase = createServiceClient();
  const { data: insertedCount, error } = await supabase.rpc(
    "notify_expiring_coupons",
  );
  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  const since = new Date(Date.now() - 5 * 60 * 1000).toISOString();
  const { data: rows } = await supabase
    .from("notifications")
    .select("user_id, title_zh, body_zh, href")
    .eq("kind", "coupon_expiring")
    .gte("created_at", since);

  let lineSent = 0;
  for (const row of rows ?? []) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("line_user_id")
      .eq("id", row.user_id)
      .maybeSingle();
    const result = await pushLineToProfile(
      (profile as { line_user_id?: string | null } | null)?.line_user_id,
      row.title_zh,
      row.body_zh ?? "",
      row.href ?? "/student/coupons",
    );
    if (result.ok) lineSent += 1;
  }

  return Response.json({
    ok: true,
    notificationsInserted: insertedCount ?? 0,
    lineSent,
  });
}

export async function GET(request: NextRequest) {
  return POST(request);
}
