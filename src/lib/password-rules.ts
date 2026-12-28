export const PASSWORD_MIN_LENGTH = 8;

/** Returns a Traditional Chinese error message, or null when the password is acceptable. */
export function passwordProblem(password: string) {
  if (password.length < PASSWORD_MIN_LENGTH) return `密碼至少 ${PASSWORD_MIN_LENGTH} 個字元`;
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) return "密碼必須同時包含英文字母和數字";
  return null;
}

export function newPasswordProblem(formData: FormData) {
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  return passwordProblem(password) ?? (password === confirm ? null : "兩次輸入的密碼不一致");
}
