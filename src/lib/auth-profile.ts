import "server-only";
import { normalizeRole, portalHome } from "@/lib/roles";
import { createClient } from "@/lib/supabase/server";

export type AuthProfile = {
  role: string;
  displayName: string;
  schoolName: string;
  schoolNameEn: string;
  unread?: number;
};

export async function loadAuthProfile(): Promise<AuthProfile | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("profiles")
    .select("role, display_name, university_id")
    .eq("id", user.id)
    .maybeSingle();

  const role = normalizeRole(data?.role ?? "student", data?.university_id) ?? "student";
  const [{ data: school }, { count }] = await Promise.all([
    data?.university_id
      ? supabase
          .from("universities")
          .select("name_zh, name_en")
          .eq("id", data.university_id)
          .maybeSingle()
      : Promise.resolve({ data: null }),
    role === "student" || role === "merchant"
      ? supabase
          .from("notifications")
          .select("id", { count: "exact", head: true })
          .eq("user_id", user.id)
          .is("read_at", null)
      : Promise.resolve({ count: 0 }),
  ]);

  return {
    role,
    displayName: data?.display_name || user.email || "會員",
    schoolName: school?.name_zh ?? "",
    schoolNameEn: school?.name_en ?? "",
    unread: count ?? 0,
  };
}

export function portalPathForRole(role: string | null | undefined, universityId?: string | null) {
  return portalHome(role === "admin" ? normalizeRole(role, universityId) : role);
}

export function safeNextPath(value: string | null | undefined) {
  const next = String(value ?? "").trim();
  if (!next.startsWith("/") || next.startsWith("//")) return "";
  return next;
}
