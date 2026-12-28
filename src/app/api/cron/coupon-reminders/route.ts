import { NextRequest } from "next/server";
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

  return Response.json({
    ok: true,
    notificationsInserted: insertedCount ?? 0,
  });
}

export async function GET(request: NextRequest) {
  return POST(request);
}
