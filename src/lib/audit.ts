import { createClient } from "@/lib/supabase/server";

export async function writeAuditLog(input: {
  action: string;
  entityType: string;
  entityId: string;
  meta?: Record<string, unknown>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;
  await supabase.from("audit_logs").insert({
    actor_id: user.id,
    action: input.action,
    entity_type: input.entityType,
    entity_id: input.entityId,
    meta: input.meta ?? {},
  });
}
