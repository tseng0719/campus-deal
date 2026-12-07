import { CouponList } from "@/components/student/CouponList";
import { createClient } from "@/lib/supabase/server";

export default async function StudentCouponsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data } = user
    ? await supabase
        .from("coupons")
        .select("id, code, status, expires_at, used_at, offers(title, terms)")
        .eq("user_id", user.id)
        .order("claimed_at", { ascending: false })
    : { data: [] };

  return (
    <CouponList
      rows={(data ?? []).map((row) => {
        const offer = Array.isArray(row.offers) ? row.offers[0] : row.offers;
        const expired = row.expires_at ? new Date(row.expires_at).getTime() < Date.now() : false;
        return {
          id: row.id,
          title: offer?.title || "",
          code: row.code,
          status: expired && row.status === "claimed" ? "expired" : row.status,
          until: row.expires_at?.slice(0, 10) ?? "",
          terms: Array.isArray(offer?.terms) ? offer.terms.join(" / ") : "",
        };
      })}
    />
  );
}
