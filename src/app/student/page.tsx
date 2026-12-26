import { StudentHome } from "@/components/student/StudentHome";
import { loadStudentIdentity } from "@/lib/student-identity";
import { createClient } from "@/lib/supabase/server";

export default async function StudentPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return <StudentHome saved={0} pending={0} unread={0} coupons={0} status="unverified" awaitingSync={false} />;

  const [campusFav, offerFav, pending, unread, coupons, identity] = await Promise.all([
    supabase.from("campus_resource_favorites").select("item_id", { count: "exact", head: true }).eq("user_id", user.id),
    supabase.from("favorites").select("offer_id", { count: "exact", head: true }).eq("user_id", user.id),
    supabase
      .from("campus_resource_submissions")
      .select("id", { count: "exact", head: true })
      .eq("submitter_id", user.id)
      .eq("status", "pending"),
    supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .is("read_at", null),
    supabase
      .from("coupons")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("status", "claimed"),
    loadStudentIdentity(user.id),
  ]);

  return (
    <StudentHome
      saved={(campusFav.count ?? 0) + (offerFav.count ?? 0)}
      pending={pending.count ?? 0}
      unread={unread.count ?? 0}
      coupons={coupons.count ?? 0}
      status={identity?.status ?? "unverified"}
      awaitingSync={Boolean(identity?.awaitingSync)}
    />
  );
}
