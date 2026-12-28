import { notFound } from "next/navigation";
import { OfferDetailView } from "@/components/offers/OfferDetailView";
import { fetchOfferBySlug } from "@/lib/data/offers";
import { getRequestLocale } from "@/lib/i18n/server";
import { localizeOffer } from "@/lib/i18n/localize";
import { loadStudentIdentity } from "@/lib/student-identity";
import { createClient } from "@/lib/supabase/server";

type OfferDetailProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: OfferDetailProps) {
  const { slug } = await params;
  const offer = await fetchOfferBySlug(slug);
  const locale = await getRequestLocale();
  return {
    title: offer ? localizeOffer(offer, locale).title : "Offer",
  };
}

export default async function OfferDetailPage({ params }: OfferDetailProps) {
  const { slug } = await params;
  const offer = await fetchOfferBySlug(slug);
  if (!offer) notFound();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: saved } = user
    ? await supabase.from("favorites").select("offer_id").eq("user_id", user.id).eq("offer_id", offer.id).maybeSingle()
    : { data: null };
  const { data: coupon } = user
    ? await supabase
        .from("coupons")
        .select("code, status")
        .eq("user_id", user.id)
        .eq("offer_id", offer.id)
        .in("status", ["claimed", "used"])
        .maybeSingle()
    : { data: null };
  const identity = user ? await loadStudentIdentity(user.id) : null;
  const { data: schools } = offer.universityIds.length
    ? await supabase.from("universities").select("id, name_zh, name_en").in("id", offer.universityIds)
    : { data: [] };
  const { data: merchant } =
    offer.sourceType === "merchant" && offer.merchantId
      ? await supabase.from("merchants").select("name, address, city").eq("id", offer.merchantId).maybeSingle()
      : { data: null };
  const studentSchool =
    identity?.latest?.status === "verified" ? identity.latest.universityId : identity?.universityId ?? "";
  const schoolRestricted = offer.universityIds.length > 0 || offer.dealType === "campus_partnership";
  return (
    <OfferDetailView
      offer={offer}
      schools={(schools ?? []).map((school) => ({ id: school.id, nameZh: school.name_zh, nameEn: school.name_en }))}
      schoolEligible={!schoolRestricted || offer.universityIds.includes(studentSchool)}
      saved={Boolean(saved)}
      signedIn={Boolean(user)}
      existingCode={coupon?.code ?? ""}
      couponUsed={coupon?.status === "used"}
      studentStatus={identity?.status ?? "unverified"}
      canClaim={Boolean(identity?.canClaim)}
      studentRole={identity?.role ?? ""}
      awaitingSync={Boolean(identity?.awaitingSync)}
      location={merchant?.address ? { name: merchant.name, address: merchant.address, city: merchant.city ?? "" } : null}
    />
  );
}
