import { redirect } from "next/navigation";
import { LoginView } from "@/components/auth/LoginView";
import { loadAuthProfile, portalPathForRole, safeNextPath } from "@/lib/auth-profile";
import { getRequestLocale, tx } from "@/lib/i18n/server";

export async function generateMetadata() {
  const locale = await getRequestLocale();
  return { title: tx(locale, "登入", "Sign in") };
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const nextPath = safeNextPath(next);
  const profile = await loadAuthProfile();
  if (profile) redirect(nextPath || portalPathForRole(profile.role));
  return <LoginView nextPath={nextPath} />;
}
