import { NotificationList } from "@/components/student/NotificationList";
import { loadOwnMerchant } from "@/lib/data/deal-workflow";
import { notificationTarget } from "@/lib/notification-targets";
import { cleanNotificationBody, formatStudentTime } from "@/lib/student-format";

export default async function MerchantNotificationsPage() {
  const { supabase, user } = await loadOwnMerchant();
  const { data } = await supabase
    .from("notifications")
    .select("id, kind, title_zh, title_en, body_zh, body_en, href, read_at, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <NotificationList
      rows={(data ?? []).map((row) => ({
        id: row.id,
        titleZh: row.title_zh,
        titleEn: row.title_en,
        bodyZh: cleanNotificationBody(row.body_zh),
        bodyEn: cleanNotificationBody(row.body_en),
        href: row.href?.startsWith("/merchant/") ? row.href : notificationTarget(row.kind, row.href) || row.href,
        read: Boolean(row.read_at),
        createdAt: formatStudentTime(row.created_at),
      }))}
    />
  );
}
