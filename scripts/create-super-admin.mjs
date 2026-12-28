// Provisions the initial super admin with the Supabase service role key.
// Usage: node scripts/create-super-admin.mjs [email]
// Credentials are written to .env.super-admin (gitignored) and never printed.
import { createClient } from "@supabase/supabase-js";
import { randomInt } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const file = ".env.super-admin";
if (existsSync(file)) {
  console.log(`${file} already exists; leaving the current super admin unchanged.`);
  process.exit(0);
}

const env = {};
for (const line of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
  const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (match) env[match[1]] = match[2].replace(/^["']|["']$/g, "");
}
const key = env.SUPABASE_SECRET_KEY || env.SUPABASE_SERVICE_ROLE_KEY;
if (!key) throw new Error("Missing Supabase service key in .env.local");
const db = createClient(env.NEXT_PUBLIC_SUPABASE_URL, key, { auth: { persistSession: false, autoRefreshToken: false } });

const email = process.argv[2] || "super@gmail.com";
const words = ["Maple", "Cedar", "River", "Amber", "Coral", "Olive", "Sunny", "Lunar"];
const password = `Super${words[randomInt(words.length)]}${randomInt(100, 1000)}`;

const { data, error } = await db.auth.admin.createUser({
  email,
  password,
  email_confirm: true,
  user_metadata: { display_name: "最高管理員" },
  app_metadata: { campus_role: "super_admin" },
});
if (error) throw new Error(error.message);

const id = data.user.id;
let updated = await db.from("profiles").update({ role: "super_admin", university_id: null, display_name: "最高管理員" }).eq("id", id).select("id");
if (updated.error) {
  // Before 20261228010000_super_admin_role.sql, a school-less admin is the super admin.
  updated = await db.from("profiles").update({ role: "admin", university_id: null, display_name: "最高管理員" }).eq("id", id).select("id");
}
if (updated.error || !updated.data?.length) {
  await db.auth.admin.deleteUser(id);
  throw new Error(updated.error?.message || "Profile was not created");
}

writeFileSync(file, `SUPER_ADMIN_EMAIL=${email}\nSUPER_ADMIN_PASSWORD=${password}\n`);
console.log(`Created ${email}. Credentials saved in ${file}`);
