import { SchoolAdminApplyForm } from "@/components/auth/SchoolAdminApplyForm";
import { fetchUniversities } from "@/lib/data/universities";
import { getRequestLocale, tx } from "@/lib/i18n/server";
import { normalizeRole } from "@/lib/roles";
import { createClient } from "@/lib/supabase/server";

export async function generateMetadata() {
  const locale = await getRequestLocale();
  return { title: tx(locale, "學校管理員申請", "School admin application") };
}

export default async function SchoolAdminRegisterPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const [universities, profileResult, applicationResult] = await Promise.all([
    fetchUniversities(),
    user
      ? supabase.from("profiles").select("role, display_name, university_id").eq("id", user.id).maybeSingle()
      : Promise.resolve({ data: null }),
    user
      ? supabase
          .from("school_admin_applications")
          .select("status, review_note, university_id, created_at")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle()
      : Promise.resolve({ data: null }),
  ]);
  const profile = profileResult.data;
  const application = applicationResult.data;

  return (
    <SchoolAdminApplyForm
      signedIn={Boolean(user)}
      role={normalizeRole(profile?.role, profile?.university_id) ?? ""}
      displayName={profile?.display_name ?? ""}
      universityId={profile?.university_id ?? ""}
      email={user?.email ?? ""}
      application={
        application
          ? {
              status: application.status,
              reviewNote: application.review_note,
              school: universities.find((school) => school.id === application.university_id)?.nameZh ?? "",
            }
          : null
      }
      universities={universities.map((u) => ({
        id: u.id,
        nameZh: u.nameZh,
        nameEn: u.nameEn,
        region: u.region || u.city,
      }))}
    />
  );
}
