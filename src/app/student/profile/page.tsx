import { ProfileEditor } from "@/components/student/ProfileEditor";
import { DUAL_TAIPEI_REGIONS } from "@/lib/data/universities";
import { demoAccounts } from "@/lib/demo-accounts";
import { hasLineLogin } from "@/lib/line";
import { loadStudentIdentity } from "@/lib/student-identity";
import { createClient } from "@/lib/supabase/server";

export default async function StudentProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ line?: string }>;
}) {
  const { line } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let profile: {
    display_name: string | null;
    avatar_url: string | null;
    university_id: string | null;
    line_user_id?: string | null;
  } | null = null;

  const withLine = await supabase
    .from("profiles")
    .select("display_name, avatar_url, university_id, line_user_id")
    .eq("id", user?.id ?? "")
    .maybeSingle();
  if (!withLine.error) {
    profile = withLine.data;
  } else {
    const fallback = await supabase
      .from("profiles")
      .select("display_name, avatar_url, university_id")
      .eq("id", user?.id ?? "")
      .maybeSingle();
    profile = fallback.data;
  }

  const identity = user ? await loadStudentIdentity(user.id) : null;

  const { data: schools } = await supabase
    .from("universities")
    .select("id, name_zh, name_en")
    .eq("is_active", true)
    .in("region", [...DUAL_TAIPEI_REGIONS])
    .order("name_zh");

  return (
    <ProfileEditor
      email={user?.email ?? ""}
      displayName={profile?.display_name ?? ""}
      avatarUrl={profile?.avatar_url ?? ""}
      universityId={profile?.university_id ?? ""}
      schools={(schools ?? []).map((school) => ({
        id: school.id,
        nameZh: school.name_zh,
        nameEn: school.name_en,
      }))}
      lineLinked={Boolean(profile?.line_user_id)}
      lineLoginEnabled={hasLineLogin()}
      lineFlash={line}
      studentStatus={identity?.status ?? "unverified"}
      awaitingSync={Boolean(identity?.awaitingSync)}
      demoAccount={demoAccounts.some((account) => account.email === user?.email)}
    />
  );
}
