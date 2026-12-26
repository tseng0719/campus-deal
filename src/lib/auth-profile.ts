import "server-only";
import { createClient } from "@/lib/supabase/server";

export type AuthProfile = {
  role: string;
  displayName: string;
  schoolName: string;
  schoolNameEn: string;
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

  const { data: school } = data?.university_id
    ? await supabase
        .from("universities")
        .select("name_zh, name_en")
        .eq("id", data.university_id)
        .maybeSingle()
    : { data: null };

  return {
    role: data?.role ?? "student",
    displayName: data?.display_name || user.email || "會員",
    schoolName: school?.name_zh ?? "",
    schoolNameEn: school?.name_en ?? "",
  };
}

export function portalPathForRole(role: string | null | undefined) {
  if (role === "admin") return "/admin";
  if (role === "merchant") return "/merchant";
  return "/student";
}

export function safeNextPath(value: string | null | undefined) {
  const next = String(value ?? "").trim();
  if (!next.startsWith("/") || next.startsWith("//")) return "";
  return next;
}
