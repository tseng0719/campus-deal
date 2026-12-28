import { redirect } from "next/navigation";
import { adminHref, normalizeRole } from "@/lib/roles";
import { createClient } from "@/lib/supabase/server";

export type AdminScope = {
  userId: string;
  role: "super_admin" | "university_admin";
  universityId: string | null;
  schoolName: string;
  schoolNameEn: string;
  schoolSlug: string;
  legacyRole: boolean;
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
  const role = normalizeRole(data?.role, data?.university_id);
  if (role !== "super_admin" && role !== "university_admin") return null;
  const universityId = role === "university_admin" ? (data?.university_id as string) : null;
  const { data: school } = universityId
    ? await supabase
        .from("universities")
        .select("name_zh, name_en, slug")
        .eq("id", universityId)
        .maybeSingle()
    : { data: null };
  return {
    userId: user.id,
    role,
    universityId,
    schoolName: school?.name_zh ?? "",
    schoolNameEn: school?.name_en ?? "",
    schoolSlug: school?.slug ?? "",
    legacyRole: data?.role === "admin",
  };
}

export async function requireAdminPage(next = "/admin") {
  const scope = await getAdminScope();
  if (!scope) redirect(`/login?next=${next}`);
  return scope;
}

export async function requireSuperAdminPage(next = "/admin") {
  const scope = await requireAdminPage(adminHref(next, true));
  if (scope.role !== "super_admin") redirect("/admin");
  return scope;
}
