import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "node:fs";

function loadEnv() {
  const text = readFileSync(".env.local", "utf8");
  const env = {};
  for (const line of text.split(/\r?\n/)) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (!match) continue;
    env[match[1]] = match[2].replace(/^["']|["']$/g, "");
  }
  return env;
}

const env = loadEnv();
const merchant = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
  auth: { persistSession: false },
});
const admin = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
  auth: { persistSession: false },
});

await merchant.auth.signInWithPassword({ email: "store@gmail.com", password: "CampusDeal26" });
await admin.auth.signInWithPassword({ email: "admin@gmail.com", password: "CampusDeal26" });

const merchantId = "535a462e-1e12-405f-a117-8809748ead49";
const categoryId = "22222222-2222-4222-8222-222222222201";

async function upsertOffer({ slug, title, status, discount }) {
  const existing = await admin.from("offers").select("id, slug, status").eq("slug", slug).maybeSingle();
  const payload = {
    merchant_id: merchantId,
    category_id: categoryId,
    slug,
    title,
    subtitle: "示範合作店家",
    description: "給完成學生驗證的會員領取，到店出示核銷碼即可使用。",
    discount_label: discount,
    terms: ["限已驗證學生", "每帳號限領一次"],
    starts_at: "2026-12-01T00:00:00+08:00",
    ends_at: "2027-03-31T23:59:59+08:00",
    stock_total: 50,
    stock_remaining: 50,
    claim_count: 0,
    status,
    source_type: "merchant",
    redemption_type: "platform_coupon",
    eligibility: "已驗證的 Campus Deal 學生會員",
    how_to_use: "領券後向店員出示核銷碼",
    provider_name: "示範合作店家",
  };
  if (existing.data?.id) {
    const updated = await admin.from("offers").update(payload).eq("id", existing.data.id).select("id, slug, status");
    return updated.error?.message || updated.data;
  }
  const inserted = await merchant.from("offers").insert(payload).select("id, slug, status");
  if (inserted.error) return inserted.error.message;
  if (status === "published") {
    const published = await admin.from("offers").update({ status: "published" }).eq("id", inserted.data[0].id).select("id, slug, status");
    return published.error?.message || published.data;
  }
  return inserted.data;
}

const published = await upsertOffer({
  slug: "demo-partner-drink",
  title: "示範店學生飲品 9 折",
  status: "published",
  discount: "學生飲品 9 折",
});
const draft = await upsertOffer({
  slug: "demo-partner-review",
  title: "示範店期末審核優惠",
  status: "draft",
  discount: "套餐折 20 元",
});

const verification = await admin
  .from("student_verifications")
  .update({ status: "pending", review_note: "", note: "期末展示用驗證申請" })
  .eq("id", "7c2a9fa3-7029-4d26-8591-bd59ca32df47")
  .select("id, status");

console.log(JSON.stringify({ published, draft, verification: verification.error?.message || verification.data }, null, 2));
