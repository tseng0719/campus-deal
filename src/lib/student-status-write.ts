import "server-only";
import { createServiceClient, hasServiceRoleKey } from "@/lib/supabase/admin";

export async function notifyStudent(input: {
  userId: string;
  kind: string;
  titleZh: string;
  titleEn: string;
  bodyZh: string;
  bodyEn: string;
  href?: string;
}) {
  if (!hasServiceRoleKey()) return;
  const service = createServiceClient();
  await service.from("notifications").insert({
    user_id: input.userId,
    kind: input.kind,
    title_zh: input.titleZh,
    title_en: input.titleEn,
    body_zh: input.bodyZh,
    body_en: input.bodyEn,
    href: input.href ?? "/student/verification",
  });
}
