"use server";

import { redirect } from "next/navigation";
import { portalPathForRole, safeNextPath } from "@/lib/auth-profile";
import { updateOwnProfile } from "@/lib/student-status-write";
import { createClient } from "@/lib/supabase/server";

export type AuthState = {
  error?: string;
  success?: string;
};

export async function signIn(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const nextPath = safeNextPath(String(formData.get("next") ?? ""));

  if (!email || !password) {
    return { error: "請輸入電子郵件與密碼" };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return { error: error.message };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (nextPath) {
    if (nextPath.startsWith("/admin") && profile?.role !== "admin") redirect("/student");
    if (nextPath.startsWith("/merchant") && profile?.role !== "merchant" && profile?.role !== "admin") {
      redirect("/student");
    }
    redirect(nextPath);
  }

  redirect(portalPathForRole(profile?.role));
}

export async function signUpStudent(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const displayName = String(formData.get("display_name") ?? "").trim();
  const universityId = String(formData.get("university_id") ?? "").trim();

  if (!email || !password || !displayName) {
    return { error: "請完整填寫註冊資料" };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        display_name: displayName,
        intended_role: "student",
        university_id: universityId || null,
      },
    },
  });

  if (error) return { error: error.message };

  if (data.user && universityId) {
    await updateOwnProfile(
      data.user.id,
      { university_id: universityId },
      supabase.from("profiles").update({ university_id: universityId }).eq("id", data.user.id).select("id").maybeSingle(),
    );
  }

  return {
    success: "註冊成功！請至信箱完成驗證（若專案已啟用），或直接登入。",
  };
}

export async function signUpMerchant(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const merchantName = String(formData.get("merchant_name") ?? "").trim();
  const categoryId = String(formData.get("category_id") ?? "").trim();
  const address = String(formData.get("address") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();

  if (!email || !password || !merchantName) {
    return { error: "請完整填寫商家申請資料" };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        display_name: merchantName,
        intended_role: "merchant",
      },
    },
  });

  if (error) return { error: error.message };
  if (!data.user) return { error: "註冊失敗，請稍後再試" };

  // Role elevation to merchant should be confirmed by admin after review.
  // Create merchant application row owned by this user.
  const slug =
    merchantName
      .toLowerCase()
      .replace(/[^a-z0-9\u4e00-\u9fff]+/gi, "-")
      .replace(/^-|-$/g, "") +
    "-" +
    data.user.id.slice(0, 6);

  const { error: merchantError } = await supabase.from("merchants").insert({
    owner_id: data.user.id,
    name: merchantName,
    slug,
    category_id: categoryId || null,
    short_description: description.slice(0, 80),
    description,
    address,
    city: "",
    status: "pending",
  });

  if (merchantError) {
    return {
      error: `帳號已建立，但商家資料寫入失敗：${merchantError.message}`,
    };
  }

  // Role stays student until an admin approves the merchant application
  // (profiles RLS forbids self-changing role / verification status).

  return {
    success: "申請已送出，請等待平台審核。審核通過後即可建立優惠。",
  };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
