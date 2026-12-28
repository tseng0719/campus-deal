export const SCHOOL_ADMIN_PATHS = [
  "/admin/verifications",
  "/admin/partnerships",
  "/admin/campus-explore",
  "/admin/submissions",
  "/admin/library-submissions",
  "/admin/reports",
  "/admin/audit-logs",
  "/admin/export",
];

export function schoolAdminCanOpen(pathname: string) {
  if (pathname === "/admin" || pathname === "/admin/") return true;
  return SCHOOL_ADMIN_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

export function roleLabel(role: string | null | undefined, universityId?: string | null) {
  if (role === "admin") return universityId ? "學校管理員" : "最高管理員";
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
];

export function workflowError(message: string) {
  const value = message.toLowerCase();
  return workflowErrors.find(([key]) => value.includes(key))?.[1] ?? message;
}
