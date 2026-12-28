// Creates private accounts for each role after the roles migration is applied.
// Credentials are written to .env.role-accounts (gitignored) and never printed.
// Existing accounts are left untouched.
import { createClient } from "@supabase/supabase-js";
import { randomBytes } from "node:crypto";
import { appendFileSync, existsSync, readFileSync } from "node:fs";

const env = {};
for (const line of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
  const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (match) env[match[1]] = match[2].replace(/^["']|["']$/g, "");
}
const key = env.SUPABASE_SECRET_KEY || env.SUPABASE_SERVICE_ROLE_KEY;
if (!key) throw new Error("Missing Supabase service key in .env.local");
const db = createClient(env.NEXT_PUBLIC_SUPABASE_URL, key, { auth: { persistSession: false, autoRefreshToken: false } });

const probe = await db.from("offers").select("deal_type").limit(1);
if (probe.error) throw new Error("Apply 20261228000000_roles_and_review_workflow.sql first: " + probe.error.message);

const fju = "11111111-1111-4111-8111-111111111101";
const ntu = "11111111-1111-4111-8111-111111111102";
const category = "22222222-2222-4222-8222-222222222201";
const file = ".env.role-accounts";
const saved = existsSync(file) ? readFileSync(file, "utf8") : "";

const accounts = [
  { name: "SUPER_ADMIN", email: "superadmin@campusdeal.test", label: "最高管理員", role: "admin", school: null },
  { name: "NTU_ADMIN", email: "ntu-admin@campusdeal.test", label: "臺大管理員", role: "admin", school: ntu },
  { name: "NTU_STUDENT", email: "ntu-student@campusdeal.test", label: "臺大學生", role: "student", school: ntu },
  { name: "FJU_NEW_STUDENT", email: "fju-new@campusdeal.test", label: "輔大未驗證學生", role: "student", school: fju },
  { name: "MERCHANT_A", email: "merchant-a@campusdeal.test", label: "測試商家 A", role: "merchant" },
  { name: "MERCHANT_B", email: "merchant-b@campusdeal.test", label: "測試商家 B", role: "merchant" },
];

for (const account of accounts) {
  if (saved.includes(`${account.name}_EMAIL=`)) {
    console.log(`skip ${account.email}`);
    continue;
  }
  const password = `Cd${randomBytes(9).toString("base64url")}9`;
  const meta =
    account.role === "merchant"
      ? {
          display_name: account.label,
          intended_role: "merchant",
          merchant_name: account.label,
          merchant_category_id: category,
          merchant_description: "權限測試用商家",
          contact_name: "測試聯絡人",
          contact_phone: "0900000000",
          application_note: "權限測試",
        }
      : { display_name: account.label, intended_role: "student", university_id: account.school };
  const { data, error } = await db.auth.admin.createUser({
    email: account.email,
    password,
    email_confirm: true,
    user_metadata: meta,
  });
  if (error) {
    console.log(`failed ${account.email}: ${error.message}`);
    continue;
  }
  appendFileSync(file, `${account.name}_EMAIL=${account.email}\n${account.name}_PASSWORD=${password}\n`);
  if (account.role === "admin") {
    const updated = await db.from("profiles").update({ role: "admin", university_id: account.school }).eq("id", data.user.id);
    if (updated.error) throw new Error(updated.error.message);
  }
  console.log(`created ${account.email}`);
}
console.log(`Credentials saved in ${file}`);
