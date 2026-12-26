import { AuthStatus } from "@/components/layout/AuthStatus";
import { loadAuthProfile } from "@/lib/auth-profile";

export async function AuthMenu() {
  const profile = await loadAuthProfile();
  return <AuthStatus initialProfile={profile} />;
}
