"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { demoAccounts } from "@/lib/demo-accounts";
import { workflowError } from "@/lib/roles";
import { portalPathForRole, safeNextPath } from "@/lib/auth-profile";
import { createClient } from "@/lib/supabase/server";
import { hasWorkflowSchema } from "@/lib/workflow-schema";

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
    const home = portalPathForRole(profile?.role);
    if (nextPath.startsWith("/admin") && profile?.role !== "admin") redirect(home);
    if (nextPath.startsWith("/merchant") && profile?.role !== "merchant") redirect(home);
    if (nextPath.startsWith("/student") && profile?.role !== "student") redirect(home);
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
  if (!universityId) return { error: "請選擇所屬學校" };

  const supabase = await createClient();
  const { data: school } = await supabase
    .from("universities")
    .select("id")
    .eq("id", universityId)
    .eq("is_active", true)
    .maybeSingle();
  if (!school) return { error: "請選擇有效的學校" };

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        display_name: displayName,
        intended_role: "student",
        university_id: school.id,
      },
    },
  });

  if (error) return { error: error.message };

  if (data.user && data.session) {
    await supabase.from("profiles").update({ university_id: school.id }).eq("id", data.user.id);
  }

  return {
    success: "註冊成功！請至信箱完成驗證（若專案已啟用），或直接登入。",
  };
}

export async function signUpMerchant(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const value = (name: string) => String(formData.get(name) ?? "").trim();
  const email = value("email");
  const password = String(formData.get("password") ?? "");
  const merchantName = value("merchant_name");
  const contactName = value("contact_name");
  const contactPhone = value("contact_phone");
  const applicationNote = value("application_note");

  if (!email || !password || !merchantName || !contactName || !contactPhone || !applicationNote) {
    return { error: "請完整填寫商家資料、聯絡人與合作說明" };
  }
  if (!(await hasWorkflowSchema())) {
    return { error: "商家申請功能尚未啟用，請稍後再試" };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        display_name: merchantName.slice(0, 80),
        intended_role: "merchant",
        merchant_name: merchantName.slice(0, 80),
        merchant_category_id: value("category_id"),
        merchant_address: value("address").slice(0, 200),
        merchant_description: value("description").slice(0, 600),
        contact_name: contactName.slice(0, 60),
        contact_phone: contactPhone.slice(0, 40),
        application_note: applicationNote.slice(0, 600),
      },
    },
  });

  if (error) return { error: error.message };
  if (!data.user) return { error: "註冊失敗，請稍後再試" };
  if (data.user.identities?.length === 0) return { error: "這個電子郵件已經註冊過" };

  return {
    success: "申請已送出，將由平台統一審核。登入商家後台可查看審核進度，通過後即可建立優惠。",
  };
}

export async function applySchoolAdmin(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const value = (name: string) => String(formData.get(name) ?? "").trim();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "請先登入會員帳號" };
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profile?.role !== "student") return { error: "目前的帳號身分不能申請學校管理員" };
  if (demoAccounts.some((account) => account.email === user.email)) {
    return { error: "公開測試帳號不能申請學校管理員" };
  }
  const universityId = value("university_id");
  const applicantName = value("applicant_name");
  const unitTitle = value("unit_title");
  const contact = value("contact");
  if (!universityId || !applicantName || !unitTitle || !contact) {
    return { error: "請完整填寫學校、姓名、單位職稱與聯絡方式" };
  }
  const rpc = await supabase.rpc("submit_school_admin_application", {
    p_university_id: universityId,
    p_applicant_name: applicantName,
    p_unit_title: unitTitle,
    p_contact: contact,
    p_note: value("note"),
  });
  if (rpc.error) return { error: workflowError(rpc.error.message) };
  revalidatePath("/register/school-admin");
  revalidatePath("/admin/school-admins");
  return { success: "申請已送出，將由平台最高管理員審核。" };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/");
}
