import { CouponList } from "@/components/student/CouponList";
import { offerEnglishDiscount, offerEnglishTitle } from "@/lib/i18n/localize";
import { daysLeft, formatStudentDate, formatStudentTime, hasPassed } from "@/lib/student-format";
import { loadStudentIdentity } from "@/lib/student-identity";
import { createClient } from "@/lib/supabase/server";

export default async function StudentCouponsPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  const { view } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const [{ data }, identity] = await Promise.all([
    user
      ? supabase
          .from("coupons")
          .select("id, code, status, expires_at, used_at, claimed_at, offers(title, title_en, slug, status, terms, discount_label, discount_label_en)")
          .eq("user_id", user.id)
          .order("claimed_at", { ascending: false })
      : Promise.resolve({ data: [] }),
    user ? loadStudentIdentity(user.id) : Promise.resolve(null),
  ]);

  return (
    <CouponList
      initialView={view === "used" || view === "closed" ? view : "claimed"}
      status={identity?.status ?? "unverified"}
      canClaim={Boolean(identity?.canClaim)}
      awaitingSync={Boolean(identity?.awaitingSync)}
      rows={(data ?? []).map((row) => {
        const offer = Array.isArray(row.offers) ? row.offers[0] : row.offers;
        const expired = hasPassed(row.expires_at);
        const left = daysLeft(row.expires_at);
        return {
          id: row.id,
          title: offer?.title || "",
          titleEn: offerEnglishTitle(offer?.slug, offer?.title_en),
          href: offer?.slug && offer.status === "published" ? `/offers/${offer.slug}` : "",
          discount: offer?.discount_label || "",
          discountEn: offerEnglishDiscount(offer?.slug, offer?.discount_label_en),
          code: row.code,
          status: expired && row.status === "claimed" ? "expired" : row.status,
          until: formatStudentDate(row.expires_at),
          expiringSoon: row.status === "claimed" && !expired && left !== null && left <= 7,
          usedAt: formatStudentTime(row.used_at),
          terms: Array.isArray(offer?.terms) ? offer.terms.join(" / ") : "",
        };
      })}
    />
  );
}
