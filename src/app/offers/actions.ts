"use server";

import { createClient } from "@/lib/supabase/server";

export async function trackExternalClick(offerId: string, referrer = "") {
  const supabase = await createClient();
  const { error } = await supabase.rpc("track_offer_external_click", {
    p_offer_id: offerId,
    p_referrer: referrer,
  });
  if (error) {
    return { error: error.message };
  }
  return { success: true };
}

export async function reportOfferError(formData: FormData) {
  const offerId = String(formData.get("offer_id") ?? "");
  const reason = String(formData.get("reason") ?? "").trim();
  if (!offerId || !reason) return { error: "請填寫回報內容" };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { error } = await supabase.from("reports").insert({
    reporter_id: user?.id ?? null,
    target_type: "offer",
    target_id: offerId,
    offer_id: offerId,
    reason,
    status: "open",
  });

  if (error) return { error: error.message };
  return { success: "已送出回報，感謝協助查證。" };
}
