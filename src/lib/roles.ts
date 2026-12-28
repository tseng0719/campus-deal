export type AccountRole = "student" | "merchant" | "university_admin" | "super_admin";

export const SUPER_ADMIN_HOME = "/super-admin";
export const UNIVERSITY_ADMIN_HOME = "/admin";

export const SCHOOL_ADMIN_PATHS = [
  "/admin/verifications",
  "/admin/partnerships",
  "/admin/submissions",
  "/admin/library-submissions",
  "/admin/campus-explore",
  "/admin/audit-logs",
  "/admin/export",
  "/admin/guide",
];

export function withinPath(pathname: string, base: string) {
  return pathname === base || pathname.startsWith(`${base}/`);
}

export function schoolAdminCanOpen(pathname: string) {
  if (pathname === "/admin" || pathname === "/admin/") return true;
  return SCHOOL_ADMIN_PATHS.some((path) => withinPath(pathname, path));
}

/** Maps the pre-split `admin` value until the super admin migration is applied. */
export function normalizeRole(role: string | null | undefined, universityId?: string | null): AccountRole | null {
  if (role === "admin") return universityId ? "university_admin" : "super_admin";
  if (role === "university_admin") return universityId ? "university_admin" : null;
  if (role === "student" || role === "merchant" || role === "super_admin") return role;
  return null;
}

export function isAdminRole(role: string | null | undefined) {
  return role === "super_admin" || role === "university_admin" || role === "admin";
}

export function portalHome(role: string | null | undefined) {
  if (role === "super_admin") return SUPER_ADMIN_HOME;
  if (role === "university_admin" || role === "admin") return UNIVERSITY_ADMIN_HOME;
  if (role === "merchant") return "/merchant";
  return "/student";
}

export function adminHref(href: string, superAdmin: boolean) {
  if (!superAdmin || !withinPath(href.split("?")[0], UNIVERSITY_ADMIN_HOME)) return href;
  return SUPER_ADMIN_HOME + href.slice(UNIVERSITY_ADMIN_HOME.length);
}

export function roleLabel(role: string | null | undefined, universityId?: string | null, en = false) {
  const value = normalizeRole(role, universityId);
  if (value === "super_admin") return en ? "Super admin" : "最高管理員";
  if (value === "university_admin") return en ? "School admin" : "學校管理員";
  if (role === "merchant") return en ? "Merchant" : "商家";
  if (role === "student") return en ? "Student" : "學生";
  return en ? "Guest" : "訪客";
}

export function verificationBucket(path: string) {
  return path.split("/")[1] === "student-docs" ? "student-docs" : "submission-proofs";
}

const workflowErrors: [string, string, string][] = [
  ["super admin only", "只有最高管理員可以執行這項操作", "Only the super admin can do this"],
  ["admin only", "需要管理員權限", "Admin access is required"],
  ["merchant only", "需要商家權限", "Merchant access is required"],
  ["only review their own school", "學校管理員只能審核本校的資料", "School admins can only review their own school"],
  ["campus submissions are reviewed by the school admin", "校級投稿由學校管理員審核", "Campus submissions are reviewed by the school admin"],
  ["nationwide submissions are reviewed by the super admin", "全台投稿由最高管理員審核", "Nationwide submissions are reviewed by the super admin"],
  ["school admins cannot publish site-wide offers", "學校管理員不能發布全台優惠", "School admins cannot publish site-wide offers"],
  ["only manage their own school", "學校管理員只能管理本校的資料", "School admins can only manage their own school"],
  ["a note is required", "退回時請填寫原因", "Add a reason when returning this item"],
  ["verification is not pending", "這筆驗證申請已審核過", "This verification has already been reviewed"],
  ["verification not found", "找不到驗證申請", "Verification request not found"],
  ["merchant_not_approved", "商家尚未通過合作資格審核", "This shop is not an approved partner yet"],
  ["not_merchant_owner", "這筆資料不屬於你的店家", "This record does not belong to your shop"],
  ["offer is not pending review", "這則優惠目前不在待審核狀態", "This offer is not waiting for review"],
  ["offer is not open for review", "這則優惠目前不能審核", "This offer cannot be reviewed right now"],
  ["already reviewed the partnership", "本校已審核過這則特約優惠", "This school has already reviewed the partnership"],
  ["invalid offer period", "結束日必須晚於開始日", "The end date must be after the start date"],
  ["invalid stock", "發放數量需大於 0，且不能少於已領取數量", "Stock must be greater than 0 and not below claimed coupons"],
  ["campus partnership needs a school", "校級特約優惠至少要選擇一所合作學校", "A campus partnership needs at least one partner school"],
  ["campus partnership needs a partner unit", "請填寫合作的學校單位", "Enter the partner campus unit"],
  ["missing offer fields", "請完整填寫優惠資料", "Fill in all offer fields"],
  ["invalid school", "請選擇有效的學校", "Select a valid school"],
  ["application already pending", "你已有一筆審核中的申請", "You already have an application in review"],
  ["application is not pending", "這筆申請已審核過", "This application has already been reviewed"],
  ["only member accounts can apply", "目前的帳號身分不能申請學校管理員", "This account type cannot apply to be a school admin"],
  ["cannot become a school admin", "這個帳號不能設為學校管理員", "This account cannot become a school admin"],
  ["cannot change your own role", "不能變更自己的角色", "You cannot change your own role"],
  ["cannot change school", "驗證中或已驗證的學生不能自行更換學校", "Students cannot change school while verification is pending or approved"],
  ["could not find the function", "資料庫尚未套用新版權限設定", "The database has not applied the latest permission setup"],
  ["only the partner school admin can confirm", "正式校園合作需由對應學校的管理員確認", "The partner school admin must confirm this campus partnership"],
  ["cannot change a super admin", "不能變更最高管理員帳號", "A super admin account cannot be changed"],
  ["cannot edit another submission", "這則投稿目前不能由你修改", "You cannot edit this submission"],
  ["campus submissions must use your own school", "校園資源只能投稿到你就讀的學校", "Campus resources can only be submitted for your own school"],
  ["set your school before a campus submission", "請先在會員資料設定就讀學校，才能投稿校園資源", "Set your school in your profile before submitting a campus resource"],
  ["merchant account needs a merchant profile", "這個帳號沒有商家資料，不能設為商家", "This account has no shop profile and cannot be a merchant"],
  ["invalid role", "無效的角色", "Invalid role"],
  ["user not found", "找不到這個使用者", "User not found"],
];

export function workflowError(message: string, en = false) {
  const value = message.toLowerCase();
  const found = workflowErrors.find(([key, zh]) => value.includes(key) || message.includes(zh));
  if (!found) return message;
  return en ? found[2] : found[1];
}
