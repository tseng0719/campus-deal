import { ProfileEditor } from "@/components/student/ProfileEditor";
import { createClient } from "@/lib/supabase/server";

export default async function StudentProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, avatar_url, university_id")
    .eq("id", user?.id ?? "")
    .maybeSingle();
  const { data: schools } = await supabase
    .from("universities")
    .select("id, name_zh, name_en")
    .eq("is_active", true)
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
    />
  );
}
