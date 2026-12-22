import { pushLineToProfile } from "@/lib/line";
import { createClient } from "@/lib/supabase/server";

/** Push LINE for a Campus Deal user when they have linked LINE. */
export async function pushLineForUser(
  userId: string,
  title: string,
  body = "",
  href = "",
) {
  if (!userId) return { ok: false as const, skipped: true as const };
  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("line_user_id")
    .eq("id", userId)
    .maybeSingle();
  return pushLineToProfile(
    (profile as { line_user_id?: string | null } | null)?.line_user_id,
    title,
    body,
    href,
  );
}
