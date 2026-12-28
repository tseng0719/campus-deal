import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type AdminScope = {
  userId: string;
  universityId: string | null;
  schoolName: string;
  schoolNameEn: string;
  schoolSlug: string;
};

export async function getAdminScope(): Promise<AdminScope | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase
    .from("profiles")
    .select("role, university_id")
    .eq("id", user.id)
    .maybeSingle();
  if (data?.role !== "admin") return null;
  const { data: school } = data.university_id
    ? await supabase
        .from("universities")
        .select("name_zh, name_en, slug")
        .eq("id", data.university_id)
        .maybeSingle()
    : { data: null };
  return {
    userId: user.id,
    universityId: data.university_id,
    schoolName: school?.name_zh ?? "",
    schoolNameEn: school?.name_en ?? "",
    schoolSlug: school?.slug ?? "",
  };
}

export async function requireAdminPage(next = "/admin") {
  const scope = await getAdminScope();
  if (!scope) redirect(`/login?next=${next}`);
  return scope;
}

export async function requireSuperAdminPage(next = "/admin") {
  const scope = await requireAdminPage(next);
  if (scope.universityId) redirect("/admin");
  return scope;
}
