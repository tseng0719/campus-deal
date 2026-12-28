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

export function roleLabel(role: string | null | undefined, universityId?: string | null) {
  const value = normalizeRole(role, universityId);
  if (value === "super_admin") return "最高管理員";
  if (value === "university_admin") return "學校管理員";
  if (role === "merchant") return "商家";
  if (role === "student") return "學生";
  return "訪客";
}

export function verificationBucket(path: string) {
  return path.split("/")[1] === "student-docs" ? "student-docs" : "submission-proofs";
}

const workflowErrors: [string, string][] = [
  ["super admin only", "只有最高管理員可以執行這項操作"],
  ["admin only", "需要管理員權限"],
  ["merchant only", "需要商家權限"],
  ["only review their own school", "學校管理員只能審核本校的資料"],
  ["campus submissions are reviewed by the school admin", "校級投稿由學校管理員審核"],
  ["nationwide submissions are reviewed by the super admin", "全台投稿由最高管理員審核"],
  ["school admins cannot publish site-wide offers", "學校管理員不能發布全台優惠"],
  ["only manage their own school", "學校管理員只能管理本校的資料"],
  ["a note is required", "退回時請填寫原因"],
  ["verification is not pending", "這筆驗證申請已審核過"],
  ["verification not found", "找不到驗證申請"],
  ["merchant_not_approved", "商家尚未通過合作資格審核"],
  ["not_merchant_owner", "這筆資料不屬於你的店家"],
  ["offer is not pending review", "這則優惠目前不在待審核狀態"],
  ["offer is not open for review", "這則優惠目前不能審核"],
  ["already reviewed the partnership", "本校已審核過這則特約優惠"],
  ["invalid offer period", "結束日必須晚於開始日"],
  ["invalid stock", "發放數量需大於 0，且不能少於已領取數量"],
  ["campus partnership needs a school", "校級特約優惠至少要選擇一所合作學校"],
  ["campus partnership needs a partner unit", "請填寫合作的學校單位"],
  ["missing offer fields", "請完整填寫優惠資料"],
  ["invalid school", "請選擇有效的學校"],
  ["application already pending", "你已有一筆審核中的申請"],
  ["application is not pending", "這筆申請已審核過"],
  ["only member accounts can apply", "目前的帳號身分不能申請學校管理員"],
  ["cannot become a school admin", "這個帳號不能設為學校管理員"],
  ["cannot change your own role", "不能變更自己的角色"],
  ["cannot change school", "驗證中或已驗證的學生不能自行更換學校"],
  ["could not find the function", "資料庫尚未套用新版權限設定"],
  ["only the partner school admin can confirm", "正式校園合作需由對應學校的管理員確認"],
  ["cannot change a super admin", "不能變更最高管理員帳號"],
  ["cannot edit another submission", "這則投稿目前不能由你修改"],
  ["campus submissions must use your own school", "校園資源只能投稿到你就讀的學校"],
  ["set your school before a campus submission", "請先在會員資料設定就讀學校，才能投稿校園資源"],
  ["merchant account needs a merchant profile", "這個帳號沒有商家資料，不能設為商家"],
  ["invalid role", "無效的角色"],
  ["user not found", "找不到這個使用者"],
];

export function workflowError(message: string) {
  const value = message.toLowerCase();
  return workflowErrors.find(([key]) => value.includes(key))?.[1] ?? message;
}
