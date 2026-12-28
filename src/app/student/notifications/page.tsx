import { NotificationList } from "@/components/student/NotificationList";
import { cleanNotificationBody, formatStudentTime } from "@/lib/student-format";
import { createClient } from "@/lib/supabase/server";

export default async function NotificationsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data } = user
    ? await supabase
        .from("notifications")
        .select("id, title_zh, title_en, body_zh, body_en, href, read_at, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(50)
    : { data: [] };

  return (
    <NotificationList
      rows={(data ?? []).map((row) => ({
        id: row.id,
        titleZh: row.title_zh,
        titleEn: row.title_en,
        bodyZh: cleanNotificationBody(row.body_zh),
        bodyEn: cleanNotificationBody(row.body_en),
        href: row.href,
        read: Boolean(row.read_at),
        createdAt: formatStudentTime(row.created_at),
      }))}
    />
  );
}
