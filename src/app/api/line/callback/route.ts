import { NextRequest, NextResponse } from "next/server";
import {
  getAppBaseUrl,
  getLineLoginChannelId,
  getLineLoginChannelSecret,
  hasLineLogin,
} from "@/lib/line";
import { createClient } from "@/lib/supabase/server";

type TokenResponse = {
  id_token?: string;
};

type VerifyResponse = {
  sub?: string;
};

export async function GET(request: NextRequest) {
  const base = getAppBaseUrl();
  if (!hasLineLogin()) {
    return NextResponse.redirect(
      new URL("/student/profile?line=not_configured", base),
    );
  }

  const code = request.nextUrl.searchParams.get("code") ?? "";
  const state = request.nextUrl.searchParams.get("state") ?? "";
  const expectedState = request.cookies.get("line_oauth_state")?.value ?? "";
  if (!code || !state || !expectedState || state !== expectedState) {
    return NextResponse.redirect(
      new URL("/student/profile?line=state_error", base),
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.redirect(
      new URL("/login?next=/student/profile", base),
    );
  }

  const redirectUri = `${base}/api/line/callback`;
  const tokenRes = await fetch("https://api.line.me/oauth2/v2.1/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri,
      client_id: getLineLoginChannelId(),
      client_secret: getLineLoginChannelSecret(),
    }),
  });
  const token = (await tokenRes.json()) as TokenResponse;
  if (!tokenRes.ok || !token.id_token) {
    return NextResponse.redirect(
      new URL("/student/profile?line=token_error", base),
    );
  }

  const verifyRes = await fetch("https://api.line.me/oauth2/v2.1/verify", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      id_token: token.id_token,
      client_id: getLineLoginChannelId(),
    }),
  });
  const verified = (await verifyRes.json()) as VerifyResponse;
  const lineUserId = verified.sub?.trim() ?? "";
  if (!verifyRes.ok || !lineUserId) {
    return NextResponse.redirect(
      new URL("/student/profile?line=verify_error", base),
    );
  }

  const { error } = await supabase.rpc("link_line_account", {
    p_line_user_id: lineUserId,
  });
  if (error) {
    const fallback = await supabase
      .from("profiles")
      .update({
        line_user_id: lineUserId,
        line_linked_at: new Date().toISOString(),
      } as never)
      .eq("id", user.id);
    if (fallback.error) {
      return NextResponse.redirect(
        new URL("/student/profile?line=link_error", base),
      );
    }
  }

  const res = NextResponse.redirect(
    new URL("/student/profile?line=linked", base),
  );
  res.cookies.set("line_oauth_state", "", { path: "/", maxAge: 0 });
  return res;
}
