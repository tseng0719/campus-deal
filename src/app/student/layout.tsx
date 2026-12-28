import { redirect } from "next/navigation";
import { StudentShell } from "@/components/student/StudentShell";
import { portalPathForRole } from "@/lib/auth-profile";
import { NOTICE_COLUMNS, toUnreadNotice, type NoticeRow } from "@/lib/notification-targets";
import { createClient } from "@/lib/supabase/server";

export default async function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/student");
  const [{ data: notices, count }, { data: profile }] = await Promise.all([
    supabase
      .from("notifications")
      .select(NOTICE_COLUMNS, { count: "exact" })
      .eq("user_id", user.id)
      .is("read_at", null)
      .order("created_at", { ascending: false })
      .limit(100),
    supabase.from("profiles").select("role, university_id").eq("id", user.id).maybeSingle(),
  ]);
  if (profile && profile.role !== "student") redirect(portalPathForRole(profile.role, profile.university_id));

  return (
    <StudentShell unread={count ?? 0} notices={((notices ?? []) as NoticeRow[]).map(toUnreadNotice)}>
      {children}
    </StudentShell>
  );
}
