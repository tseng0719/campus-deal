import { MerchantShell } from "@/components/merchant/MerchantShell";
import { loadOwnMerchant } from "@/lib/data/deal-workflow";
import { NOTICE_COLUMNS, toUnreadNotice, type NoticeRow } from "@/lib/notification-targets";

export default async function MerchantLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { supabase, user } = await loadOwnMerchant();
  const { data, count } = await supabase
    .from("notifications")
    .select(NOTICE_COLUMNS, { count: "exact" })
    .eq("user_id", user.id)
    .is("read_at", null)
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <MerchantShell unread={count ?? 0} notices={((data ?? []) as NoticeRow[]).map(toUnreadNotice)}>
      {children}
    </MerchantShell>
  );
}
