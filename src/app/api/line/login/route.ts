import { NextResponse } from "next/server";
import {
  getAppBaseUrl,
  getLineLoginChannelId,
  hasLineLogin,
} from "@/lib/line";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const base = getAppBaseUrl();
  if (!hasLineLogin()) {
    return NextResponse.redirect(new URL("/student/profile?line=not_configured", base));
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.redirect(new URL("/login?next=/student/profile", base));
  }

  const state = crypto.randomUUID();
  const redirectUri = `${base}/api/line/callback`;
  const params = new URLSearchParams({
    response_type: "code",
    client_id: getLineLoginChannelId(),
    redirect_uri: redirectUri,
    state,
    scope: "profile openid",
    bot_prompt: "aggressive",
  });

  const response = NextResponse.redirect(
    `https://access.line.me/oauth2/v2.1/authorize?${params}`,
  );
  response.cookies.set("line_oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });
  return response;
}
