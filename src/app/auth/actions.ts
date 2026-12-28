"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { demoAccounts } from "@/lib/demo-accounts";
import { adminHref, normalizeRole, schoolAdminCanOpen, SUPER_ADMIN_HOME, UNIVERSITY_ADMIN_HOME, withinPath, workflowError } from "@/lib/roles";
import { portalPathForRole, safeNextPath } from "@/lib/auth-profile";
import { newPasswordProblem } from "@/lib/password-rules";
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
    .select("role, university_id")
    .eq("id", user.id)
    .maybeSingle();

  const role = normalizeRole(profile?.role, profile?.university_id);
  const home = portalPathForRole(role);

  if (nextPath) {
    const path = nextPath.split("?")[0];
    if (withinPath(path, UNIVERSITY_ADMIN_HOME)) {
      if (role === "super_admin") redirect(adminHref(nextPath, true));
      if (role !== "university_admin" || !schoolAdminCanOpen(path)) redirect(home);
    }
    if (withinPath(path, SUPER_ADMIN_HOME) && role !== "super_admin") redirect(home);
    if (withinPath(path, "/merchant") && role !== "merchant") redirect(home);
    if (withinPath(path, "/student") && role !== "student") redirect(home);
    redirect(nextPath);
  }

  redirect(home);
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
  const passwordError = newPasswordProblem(formData);
  if (passwordError) return { error: passwordError };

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

  if (error) {
    if (/already registered|already exists/i.test(error.message)) return { error: "這個電子郵件已經註冊過" };
    return { error: error.message };
  }
  // With email confirmation on, Supabase hides duplicates and returns a user without identities.
  if (data.user?.identities?.length === 0) return { error: "這個電子郵件已經註冊過" };

  if (data.user && data.session) {
    await supabase.from("profiles").update({ university_id: school.id }).eq("id", data.user.id);
  }

  return {
    success: data.session
      ? "註冊成功！可以直接登入。"
      : "註冊成功！請到信箱點擊驗證信，完成後即可登入。",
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
  const passwordError = newPasswordProblem(formData);
  if (passwordError) return { error: passwordError };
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

function appOrigin() {
  const configured = (process.env.NEXT_PUBLIC_APP_URL || process.env.APP_URL || "").trim().replace(/\/$/, "");
  if (process.env.VERCEL_ENV === "production") return "https://campus-deal-one.vercel.app";
  return configured || "http://localhost:3000";
}

export async function requestPasswordReset(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  if (!email) return { error: "請輸入電子郵件" };
  if (demoAccounts.some((account) => account.email === email)) {
    return { error: "公開測試帳號的密碼固定，無法重設" };
  }
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${appOrigin()}/reset-password`,
  });
  if (error) {
    return { error: /rate limit/i.test(error.message) ? "寄送次數太多，請稍後再試" : "重設信寄送失敗，請稍後再試" };
  }
  return { success: "如果這個電子郵件有註冊，重設密碼的連結已寄出，請到信箱查看。" };
}

export async function updatePassword(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const passwordError = newPasswordProblem(formData);
  if (passwordError) return { error: passwordError };
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "重設連結已失效，請重新申請" };
  if (demoAccounts.some((account) => account.email === user.email)) {
    return { error: "公開測試帳號的密碼固定，無法重設" };
  }
  const { error } = await supabase.auth.updateUser({ password: String(formData.get("password") ?? "") });
  if (error) return { error: /different from the old/i.test(error.message) ? "新密碼不能和舊密碼相同" : error.message };
  revalidatePath("/", "layout");
  return { success: "密碼已更新。" };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/");
}
