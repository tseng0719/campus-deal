"use server";

import { revalidatePath } from "next/cache";
import { loadStudentIdentity } from "@/lib/student-identity";
import { createClient } from "@/lib/supabase/server";

function mapClaimError(message: string) {
  const value = message.toLowerCase();
  if (value.includes("not_authenticated")) return "請先登入學生帳號";
  if (value.includes("student_not_verified")) return "需先完成學生身分驗證才能領券";
  if (value.includes("offer_unavailable")) return "這則優惠目前無法領取";
  if (value.includes("offer_not_in_period")) return "這則優惠不在活動期間";
  if (value.includes("out_of_stock")) return "優惠券已領完";
  if (value.includes("school_not_eligible")) return "這則優惠不適用於你驗證的學校";
  if (value.includes("already_claimed")) return "你已經領過這張優惠券";
  return message;
}

export async function claimCoupon(offerId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "請先登入學生帳號" };

  const identity = await loadStudentIdentity(user.id);
  if (!identity || identity.role !== "student") return { error: "只有學生可以領取合作優惠券" };
  if (identity.awaitingSync) return { error: "學生身分已通過，帳號狀態同步完成後即可領券" };
  if (identity.profileStatus === "pending" || identity.status === "pending") {
    return { error: "學生身分審核中，通過後才能領券" };
  }
  if (identity.profileStatus === "rejected" || identity.status === "rejected") {
    return { error: "學生身分未通過，請重新提交驗證後再領券" };
  }
  if (!identity.canClaim) return { error: "需先完成學生身分驗證才能領券" };

  const { data, error } = await supabase.rpc("claim_coupon", { p_offer_id: offerId });
  if (error) return { error: mapClaimError(error.message) };

  revalidatePath("/student/coupons");
  revalidatePath("/student");
  revalidatePath("/admin");
  revalidatePath("/merchant", "layout");
  revalidatePath("/offers");
  return { ok: true, code: (data as { code?: string } | null)?.code ?? "" };
}
