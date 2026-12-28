import "server-only";
import { createClient } from "@/lib/supabase/server";

export async function hasWorkflowSchema() {
  const supabase = await createClient();
  const { error } = await supabase.from("offers").select("deal_type").limit(1);
  return !error;
}
