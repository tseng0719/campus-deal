import { MerchantApplicationForm, MerchantProfileForm } from "@/components/merchant/MerchantForms";
import { loadPhoto } from "@/lib/content-photos";
import { loadOwnMerchant } from "@/lib/data/deal-workflow";
import { hasGoogleMapsKey } from "@/lib/google-maps";
import { getRequestLocale, tx } from "@/lib/i18n/server";
import { presentText } from "@/lib/i18n/to-english";
import { merchantStatusLabel } from "@/lib/offers/deal-type";

export default async function MerchantProfilePage() {
  const locale = await getRequestLocale();
  const { supabase, merchant } = await loadOwnMerchant();
  const { data: application, error } = merchant
    ? await supabase
        .from("merchant_applications")
        .select("contact_name, contact_phone, application_note, review_note")
        .eq("merchant_id", merchant.id)
        .maybeSingle()
    : { data: null, error: null };
  const editable = merchant && !error && ["pending", "rejected", "draft"].includes(merchant.status);

  return (
    <div className="max-w-2xl">
      <h1 className="font-serif text-3xl text-brand-deep">{tx(locale, "商家資料管理", "Shop profile")}</h1>
      <p className="mt-2 text-sm text-brand-deep/65">
        {tx(locale, "合作資格：", "Partnership: ")}
        {merchantStatusLabel(merchant?.status, locale === "en")}
      </p>
      {application?.review_note ? (
        <p className="status-banner mt-4 text-sm">
          {tx(locale, "審核意見：", "Review note: ")}
          {presentText(locale, application.review_note)}
        </p>
      ) : null}
      <MerchantProfileForm
        name={merchant?.name ?? ""}
        address={merchant?.address ?? ""}
        description={merchant?.description ?? ""}
        city={merchant?.city ?? ""}
        googleSearch={hasGoogleMapsKey()}
        photoUrl={await loadPhoto("merchant", merchant?.id)}
      />
      {editable ? (
        <section className="mt-10 border-t border-brand-deep/15 pt-6">
          <h2 className="font-serif text-xl text-brand-deep">{tx(locale, "合作申請", "Partnership application")}</h2>
          <MerchantApplicationForm
            contactName={application?.contact_name ?? ""}
            contactPhone={application?.contact_phone ?? ""}
            note={application?.application_note ?? ""}
            rejected={merchant.status === "rejected"}
          />
        </section>
      ) : null}
    </div>
  );
}
