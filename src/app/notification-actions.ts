"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function markOwnNotificationsRead(ids?: string[]) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "請先登入" };
  if (ids && !ids.length) return { ok: true };
  let query = supabase
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("user_id", user.id)
    .is("read_at", null);
  if (ids) query = query.in("id", ids.slice(0, 100));
  const { error } = await query;
  if (error) return { error: error.message };
  revalidatePath("/student", "layout");
  revalidatePath("/merchant", "layout");
  return { ok: true };
}
