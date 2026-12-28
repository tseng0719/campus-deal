import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import { getRequestLocale, tx } from "@/lib/i18n/server";
import { createClient } from "@/lib/supabase/server";

export async function generateMetadata() {
  const locale = await getRequestLocale();
  return { title: tx(locale, "重設密碼", "Reset password") };
}

export default async function ResetPasswordPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return <ResetPasswordForm signedIn={Boolean(user)} />;
}
