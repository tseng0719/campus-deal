// Runs the role and review workflow checks in an in-memory Postgres.
// Only reads the live schema description; nothing is written to Supabase.
// Usage: npm i --no-save @electric-sql/pglite && node scripts/test-roles-local.mjs
import { readFileSync } from "node:fs";
const { PGlite } = await import(process.env.PGLITE_PATH || "@electric-sql/pglite").catch(() => {
  console.error("Install PGlite first: npm i --no-save @electric-sql/pglite");
  process.exit(1);
});
const root = process.argv[2] || process.cwd();
const env = {};
for (const line of readFileSync(root + "/.env.local", "utf8").split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, "");
}
const key = env.SUPABASE_SECRET_KEY || env.SUPABASE_SERVICE_ROLE_KEY;
const spec = await (await fetch(env.NEXT_PUBLIC_SUPABASE_URL + "/rest/v1/", { headers: { apikey: key, Authorization: "Bearer " + key } })).json();
process.on("uncaughtException", (e) => { console.log("ERR", e.message, e.where || "", (e.query || "").slice(Math.max(0, (e.position || 0) - 100), (e.position || 0) + 100)); process.exit(1); });
const db = new PGlite();
await db.exec(`
create role anon; create role authenticated; create role service_role bypassrls; create role supabase_auth_admin; create role authenticator;
create schema auth; create schema storage;
create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb default '{}', raw_app_meta_data jsonb default '{}', last_sign_in_at timestamptz);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant usage on schema auth, storage, public to anon, authenticated, service_role, supabase_auth_admin;
grant execute on function auth.uid() to public;
create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
alter table storage.objects enable row level security;
grant select, insert, update, delete on storage.objects to authenticated;
create function storage.foldername(name text) returns text[] language sql as $$ select (string_to_array(name,'/'))[1:array_length(string_to_array(name,'/'),1)-1] $$;
`);
const enums = new Map();
for (const d of Object.values(spec.definitions)) for (const p of Object.values(d.properties)) if (p.enum) enums.set(p.format, p.enum);
enums.set("public.user_role", ["student", "merchant", "admin"]);
for (const [n, v] of enums) await db.exec(`create type ${n} as enum (${v.map((x) => `'${x}'`).join(",")})`);
const fks = [];
for (const [t, d] of Object.entries(spec.definitions)) {
  const cols = []; const pk = [];
  for (const [c, p] of Object.entries(d.properties)) {
    let def = "";
    if (p.default !== undefined) def = " default " + (["gen_random_uuid()", "now()", "auth.uid()"].includes(p.default) ? p.default : typeof p.default === "string" ? `'${p.default}'` : p.default);
    const nn = (d.required || []).includes(c) ? " not null" : "";
    cols.push(`${c} ${p.format.replace("int32", "int4").replace("int64", "int8")}${nn}${def}`);
    if (p.description?.includes("<pk/>")) pk.push(c);
    const fk = p.description?.match(/<fk table='(\w+)' column='(\w+)'/);
    if (fk) fks.push(`alter table public.${t} add foreign key (${c}) references public.${fk[1]}(${fk[2]})`);
  }
  if (pk.length) cols.push(`primary key (${pk.join(",")})`);
  await db.exec(`create table public.${t} (${cols.join(",")})`);
}
for (const f of fks) await db.exec(f);
await db.exec(`
create function public.is_admin() returns boolean language sql as $$ select false $$;
alter table public.offers alter column terms set default '{}';
alter table public.audit_logs alter column meta set default '{}';
create function public.handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$ begin insert into public.profiles(id, display_name) values (new.id, coalesce(new.raw_user_meta_data->>'display_name','')); return new; end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();
grant insert on auth.users to supabase_auth_admin;
`);
for (const f of ["20260327050000_submission_revise_guard.sql", "20260327070000_report_statuses.sql", "20260327080000_school_admin.sql", "20260331050000_student_identity_status_sync.sql"]) {
  await db.exec(readFileSync(root + "/supabase/migrations/" + f, "utf8"));
}
await db.exec(`create trigger campus_resource_submissions_guard before insert or update on public.campus_resource_submissions for each row execute function public.guard_submission_write();`);
const mig = readFileSync(root + "/supabase/migrations/20261228000000_roles_and_review_workflow.sql", "utf8");
await db.exec(mig);
await db.exec(mig);
console.log("migration applied twice");

const q = async (s, p) => (await db.query(s, p)).rows;
const fju = "11111111-1111-4111-8111-111111111101", ntu = "11111111-1111-4111-8111-111111111102", cat = "22222222-2222-4222-8222-222222222201";
await db.exec(`insert into universities(id,name_zh,name_en,city,is_active,slug) values ('${fju}','輔仁大學','FJU','新北市',true,'fju'),('${ntu}','國立臺灣大學','NTU','台北市',true,'ntu');
insert into categories(id,slug,name_zh,name_en,description_zh,sort_order) values ('${cat}','food','餐飲','Food','',1);`);
const mk = async (email, meta = {}) => {
  const id = crypto.randomUUID();
  await db.exec("set session authorization supabase_auth_admin");
  await q("insert into auth.users(id,email,raw_user_meta_data) values ($1,$2,$3)", [id, email, JSON.stringify(meta)]);
  await db.exec("set session authorization postgres");
  return id;
};
const sup = await mk("super@t");
const sa1 = await mk("sa1@t");
const sa2 = await mk("sa2@t");
await q("update profiles set role='admin' where id=$1", [sup]);
await q("update profiles set role='admin', university_id=$2 where id=$1", [sa1, fju]);
await q("update profiles set role='admin', university_id=$2 where id=$1", [sa2, ntu]);
const boot = await mk("boot@t");
await q(`update auth.users set raw_app_meta_data='{"campus_role":"super_admin"}' where id=$1`, [boot]);
const mig2 = readFileSync(root + "/supabase/migrations/20261228010000_super_admin_role.sql", "utf8");
await db.exec(mig2);
await db.exec(mig2);
await db.exec("discard plans");
console.log("super admin migration applied twice");
const s1 = await mk("s1@t", { university_id: fju });
const s2 = await mk("s2@t", { university_id: ntu });
const s3 = await mk("s3@t", { university_id: fju });
const m1 = await mk("m1@t", { intended_role: "merchant", merchant_name: "M1", contact_name: "A" });
const m2 = await mk("m2@t", { intended_role: "merchant", merchant_name: "M2" });
const applicant = await mk("ap@t", { university_id: ntu });

async function as(uid, sql, params = []) {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claim.sub',$1,true)", [uid || ""]);
    await db.exec(`set local role ${uid ? "authenticated" : "anon"}`);
    const r = await q(sql, params);
    await db.exec("commit");
    return r;
  } catch (e) {
    await db.exec("rollback");
    throw e;
  }
}
let fails = 0;
const ok = (name, cond) => { console.log((cond ? "PASS " : "FAIL ") + name); if (!cond) fails++; };
const deny = async (name, p) => { try { const r = await p; ok(name + " (rows " + r.length + ")", r.length === 0); } catch (e) { ok(name + " -> " + e.message, true); } };

const roleOf = async (id) => (await q("select role, university_id, student_status from profiles where id=$1", [id]))[0];
ok("legacy admin split", (await roleOf(sup)).role === "super_admin" && (await roleOf(sa1)).role === "university_admin");
ok("backend bootstrap promoted", (await roleOf(boot)).role === "super_admin");
const spoof = await mk("spoof@t", { intended_role: "super_admin", role: "super_admin", campus_role: "super_admin" });
ok("signup cannot become super admin", (await roleOf(spoof)).role === "student");
await deny("user cannot self promote", as(spoof, "update profiles set role='super_admin' where id=$1 returning id", [spoof]));
await deny("university admin needs school", q("update profiles set university_id=null where id=$1 returning id", [sa1]));
ok("signup school saved", (await q("select university_id from profiles where id=$1", [s1]))[0].university_id === fju);
const mer1 = (await q("select id,status from merchants where owner_id=$1", [m1]))[0];
const mer2 = (await q("select id,status from merchants where owner_id=$1", [m2]))[0];
ok("merchant application created", mer1?.status === "pending");
const payload = (type) => JSON.stringify({ deal_type: type, title: "T", discount_label: "9折", description: "D", category_id: cat, starts_at: new Date(Date.now() - 864e5).toISOString(), ends_at: new Date(Date.now() + 864e5 * 10).toISOString(), stock_total: 5, terms: ["a"], partnership_unit: "學生會" });
await deny("unapproved merchant cannot create offer", as(m1, "select save_merchant_offer(null,$1,'{}',true)", [payload("merchant_deal")]));
await deny("school admin cannot approve merchant", as(sa1, "select admin_review_merchant($1,'approved','')", [mer1.id]));
await as(sup, "select admin_review_merchant($1,'approved','')", [mer1.id]);
await as(sup, "select admin_review_merchant($1,'approved','')", [mer2.id]);
await deny("merchant cannot change own status", as(m1, "update merchants set status='approved' where id=$1 returning id", [mer1.id]));
ok("merchant edits own profile", (await as(m1, "update merchants set name='M1b' where id=$1 returning id", [mer1.id])).length === 1);
ok("merchant cannot edit other merchant", (await as(m1, "update merchants set name='x' where id=$1 returning id", [mer2.id])).length === 0);

const verify = async (u, school) => (await as(u, "insert into student_verifications(user_id,university_id,document_path,student_id_number,status) values ($1,$2,$3,'123','pending') returning id", [u, school, u + "/student-docs/x"]))[0].id;
const v1 = await verify(s1, fju), v2 = await verify(s2, ntu), v3 = await verify(s3, fju);
await as(s2, "insert into storage.objects(bucket_id,name) values ('student-docs',$1)", [s2 + "/student-docs/x"]);
ok("other school admin cannot read doc", (await as(sa1, "select * from storage.objects")).length === 0);
ok("own school admin can read doc", (await as(sa2, "select * from storage.objects")).length === 1);
ok("other student cannot read doc", (await as(s1, "select * from storage.objects")).length === 0);
ok("merchant cannot read doc", (await as(m1, "select * from storage.objects")).length === 0);
await deny("school admin cannot review other school", as(sa1, "select admin_review_student_verification($1,'verified','')", [v2]));
ok("school admin cannot see other school verification", (await as(sa1, "select * from student_verifications where id=$1", [v2])).length === 0);
await as(sa1, "select admin_review_student_verification($1,'verified','')", [v1]);
await as(sup, "select admin_review_student_verification($1,'verified','')", [v2]);
await as(sa1, "select admin_review_student_verification($1,'rejected','模糊')", [v3]);
ok("rejected can resubmit", (await as(s3, "update student_verifications set status='pending' where id=$1 returning id", [v3])).length === 1);
await deny("verified student cannot switch school", as(s1, "update profiles set university_id=$2 where id=$1 returning id", [s1, ntu]));
await deny("student cannot self verify", as(s3, "update profiles set student_status='verified' where id=$1 returning id", [s3]));
await deny("school admin cannot edit profiles", as(sa1, "update profiles set student_status='verified' where id=$1 returning id", [s3]));

const o1 = (await as(m1, "select save_merchant_offer(null,$1,$2,true) id", [payload("merchant_deal"), [fju, ntu]]))[0].id;
ok("pending offer hidden from anon", (await as(null, "select id from offers where id=$1", [o1])).length === 0);
ok("pending offer hidden from student", (await as(s1, "select id from offers where id=$1", [o1])).length === 0);
await deny("merchant cannot self publish", as(m1, "update offers set status='published' where id=$1 returning id", [o1]));
await deny("other merchant cannot edit offer", as(m2, "select save_merchant_offer($1,$2,'{}',true)", [o1, payload("merchant_deal")]));
await deny("school admin cannot review merchant deal", as(sa1, "select review_merchant_deal($1,'approved','')", [o1]));
await as(sup, "select review_merchant_deal($1,'approved','')", [o1]);
ok("merchant deal published once", (await as(null, "select id from offers where id=$1", [o1])).length === 1);
await deny("unverified cannot claim", as(s3, "select claim_coupon($1)", [o1]));
const c1 = (await as(s1, "select (claim_coupon($1)).code", [o1]))[0].code;
ok("second school claims same deal", !!(await as(s2, "select (claim_coupon($1)).code", [o1]))[0].code);
await deny("other merchant cannot redeem", as(m2, "select redeem_coupon($1)", [c1]));
await deny("admin cannot redeem", as(sup, "select redeem_coupon($1)", [c1]));
ok("preview works", (await as(m1, "select preview_coupon($1) p", [c1]))[0].p.title === "T");
await as(m1, "select redeem_coupon($1)", [c1]);
await deny("no double redeem", as(m1, "select redeem_coupon($1)", [c1]));
ok("other merchant sees no coupons", (await as(m2, "select * from coupons")).length === 0);
ok("school admin sees no coupons", (await as(sa1, "select * from coupons")).length === 0);

const o2 = (await as(m1, "select save_merchant_offer(null,$1,$2,true) id", [payload("campus_partnership"), [fju, ntu]]))[0].id;
ok("school admin sees partnership", (await as(sa1, "select id from offers where id=$1", [o2])).length === 1);
await deny("school admin cannot review other school's partnership", as(sa1, "select review_campus_partnership($1,$2,'approved','')", [o2, ntu]));
await deny("super admin cannot bulk approve partnership", as(sup, "select review_merchant_deal($1,'approved','')", [o2]));
await deny("super admin cannot confirm partnership", as(sup, "select review_campus_partnership($1,$2,'approved','')", [o2, fju]));
await deny("school admin cannot treat merchant deal as partnership", as(sa1, "select review_campus_partnership($1,$2,'approved','')", [o1, fju]));
await as(sa1, "select review_campus_partnership($1,$2,'approved','')", [o2, fju]);
ok("partnership published", (await as(null, "select id from offers where id=$1", [o2])).length === 1);
ok("only approved school public", (await as(null, "select * from offer_universities where offer_id=$1", [o2])).length === 1);
await deny("pending school student cannot claim", as(s2, "select claim_coupon($1)", [o2]));
ok("approved school student claims", !!(await as(s1, "select (claim_coupon($1)).code", [o2]))[0].code);
await as(sa2, "select review_campus_partnership($1,$2,'rejected','no')", [o2, ntu]);
ok("still published for fju", (await q("select status from offers where id=$1", [o2]))[0].status === "published");
await as(m1, "select save_merchant_offer($1,$2,$3,true)", [o2, payload("campus_partnership"), [fju]]);
ok("edit returns to review", (await q("select status from offers where id=$1", [o2]))[0].status === "pending_review");

await as(s1, "insert into favorites(user_id,offer_id) values ($1,$2)", [s1, o1]);
await deny("merchant cannot favorite", as(m1, "insert into favorites(user_id,offer_id) values ($1,$2) returning 1", [m1, o1]));
ok("admin cannot see favorites", (await as(sup, "select * from favorites")).length === 0);

const ap = (await as(applicant, "select submit_school_admin_application($1,'A','B','C','D') id", [ntu]))[0].id;
await deny("school admin cannot approve school admin", as(sa1, "select admin_review_school_admin($1,'approved','')", [ap]));
await as(sup, "select admin_review_school_admin($1,'approved','')", [ap]);
ok("school admin promoted", (await q("select role, university_id from profiles where id=$1", [applicant]))[0].role === "university_admin");
await as(sup, "select admin_set_school_admin($1,null)", [applicant]);

const cc = (await q("insert into campus_explore_categories(slug,name_zh,name_en,sort_order) values ('learning','L','L',1) returning id"))[0].id;
const item = (await as(sa1, "insert into campus_explore_items(university_id,category_id,slug,name_zh,name_en,summary_zh,description_zh,address,source_url,open_hours,price_range,cover_image_url,image_credit,status,gallery_urls,official_links,brand_name_zh,discount_label,eligibility_zh,how_to_use_zh,period_note_zh,deal_kind,search_text,conditions_zh,conditions_en,summary_en,eligibility_en,how_to_use_en,source_kind,resource_status,description_en,discount_label_en,show_map) values ($1,$2,'x','x','','','','','','','','','','draft','{}','[]','','','','','','public_info','','','','','','','admin_curated','active','','',false) returning id", [fju, cc]))[0].id;
ok("other school admin cannot see draft benefit", (await as(sa2, "select id from campus_explore_items where id=$1", [item])).length === 0);
ok("super admin edits benefit", (await as(sup, "update campus_explore_items set status='published' where id=$1 returning id", [item])).length === 1);
const sub = (await as(s1, "insert into campus_resource_submissions(university_id,submitter_id,name_zh,name_en,summary_zh,eligibility_zh,conditions_zh,how_to_use_zh,source_url,status,review_note,info_scope,campus_category_id,provider_name,open_ended,proof_path,extra_note) values ($1,$2,'n','','s','e','c','h','https://x','pending','','campus',$3,'p',true,'','') returning id", [fju, s1, cc]))[0].id;
await deny("other school admin cannot review submission", as(sa2, "select admin_review_submission($1,'approved','')", [sub]));
await deny("school admin cannot review own school submission", as(sa1, "select admin_review_submission($1,'rejected','no')", [sub]));
ok("school admin cannot see submissions", (await as(sa1, "select id from campus_resource_submissions")).length === 0);
ok("super admin reviews submission", !!(await as(sup, "select admin_review_submission($1,'rejected','no') id", [sub]))[0].id);
const rep = (await as(s1, "insert into campus_resource_reports(item_id,reporter_id,reason,status,detail,proof_path,resolution_note,reason_code) values ($1,$2,'r','pending','','','','other') returning id", [item, s1]))[0].id;
await deny("school admin cannot handle report", as(sa1, "update campus_resource_reports set status='resolved' where id=$1 returning id", [rep]));
ok("super admin handles report", (await as(sup, "update campus_resource_reports set status='resolved' where id=$1 returning id", [rep])).length === 1);
await deny("school admin cannot manage users", as(sa1, "select super_admin_update_user($1,'university_admin',$2,null)", [s3, fju]));
await deny("school admin cannot list emails", as(sa1, "select * from super_admin_user_emails()"));
await deny("anon cannot list emails", as(null, "select * from super_admin_user_emails()"));
await deny("cannot grant super admin", as(sup, "select super_admin_update_user($1,'super_admin',null,null)", [s3]));
await deny("cannot edit self", as(sup, "select super_admin_update_user($1,'student',$2,null)", [sup, fju]));
await deny("merchant role needs shop", as(sup, "select super_admin_update_user($1,'merchant',null,null)", [s3]));
await as(sup, "select super_admin_update_user($1,'university_admin',$2,null)", [s3, fju]);
ok("user promoted to university admin", (await roleOf(s3)).role === "university_admin");
await as(sup, "select super_admin_update_user($1,'student',$2,'rejected')", [s3, fju]);
ok("user returned to student", (await roleOf(s3)).role === "student" && (await roleOf(s3)).student_status === "rejected");
ok("verification synced", (await q("select status from student_verifications where id=$1", [v3]))[0].status === "rejected");
ok("super admin lists emails", (await as(sup, "select * from super_admin_user_emails()")).length > 0);
await deny("school admin cannot edit universities", as(sa1, "update universities set name_zh='x' where id=$1 returning id", [fju]));
ok("super admin edits universities", (await as(sup, "update universities set city='新北市' where id=$1 returning id", [fju])).length === 1);
ok("school admin writes audit log", (await as(sa1, "insert into audit_logs(actor_id,action,entity_type,entity_id) values ($1,'t','t',$1) returning id", [sa1])).length === 1);
ok("student marks notification", (await as(s1, "update notifications set read_at=now() where user_id=$1 returning id", [s1])).length > 0);
await deny("school admin cannot write brands", as(sa1, "insert into brands(slug,name_zh) values ('b','b') returning id"));
ok("super admin writes curated offer", (await as(sup, "insert into offers(slug,title,discount_label,starts_at,stock_total,stock_remaining,source_type,redemption_type,status) values ('c','c','d',now(),0,0,'admin_curated','external_link','published') returning deal_type"))[0].deal_type === "official_curated");
ok("anon reads universities", (await as(null, "select id from universities")).length === 2);
await as(null, "select track_offer_external_click($1,'x')", [o1]);
await as(sa1, "select track_offer_external_click($1,'x')", [o1]);
ok("external clicks tracked", (await q("select external_click_count c from offers where id=$1", [o1]))[0].c === 2);
ok("student still sees offer of held coupon", (await as(s1, "select id from offers where id=$1", [o2])).length === 1);
ok("other student cannot see held-only offer", (await as(s2, "select id from offers where id=$1", [o2])).length === 0);
await deny("pending student cannot move verification school", as(s3, "update student_verifications set university_id=$2 where id=$1 returning id", [v3, ntu]));
await deny("student cannot delete student doc", as(s2, "delete from storage.objects returning id"));
await deny("other merchant cannot archive", as(m2, "select archive_merchant_offer($1)", [o1]));
ok("owner archives offer", !!(await as(m1, "select archive_merchant_offer($1) id", [o1]))[0].id);
ok("archived offer hidden", (await as(null, "select id from offers where id=$1", [o1])).length === 0);
await deny("anon cannot claim", as(null, "select claim_coupon($1)", [o1]));
ok("super admin writes announcement", (await as(sup, "insert into announcements(title,body,is_published) values ('a','b',true) returning id")).length === 1);
ok("anon reads announcement", (await as(null, "select id from announcements")).length === 1);
await db.exec("drop table if exists public.content_photos");
const mig3 = readFileSync(root + "/supabase/migrations/20261228020000_content_photos.sql", "utf8");
await db.exec(mig3);
await db.exec(mig3);
const photo = (u, kind, id, file = "a.webp") => as(u, "insert into content_photos(kind,entity_id,path) values ($1,$2,$3) on conflict (kind,entity_id) do update set path=excluded.path returning path", [kind, id, `${kind}/${id}/${file}`]);
const obj = (u, name) => as(u, "insert into storage.objects(bucket_id,name) values ('content-photos',$1) returning id", [name]);
ok("merchant uploads offer photo", (await obj(m1, `offer/${o2}/a.webp`)).length === 1 && (await photo(m1, "offer", o2)).length === 1);
ok("merchant replaces offer photo", (await photo(m1, "offer", o2, "b.webp"))[0].path.endsWith("b.webp"));
await deny("other merchant cannot set offer photo", photo(m2, "offer", o2));
await deny("other merchant cannot upload offer photo", obj(m2, `offer/${o2}/x.webp`));
await deny("photo path must match record", as(m1, "update content_photos set path='offer/other/x.webp' where entity_id=$1 returning path", [o2]));
ok("merchant sets shop photo", (await photo(m1, "merchant", mer1.id)).length === 1);
await deny("student cannot set category photo", photo(s1, "category", "food"));
ok("super admin sets category photo", (await photo(sup, "category", "food")).length === 1);
ok("super admin edits merchant offer photo", (await photo(sup, "offer", o1)).length === 1);
ok("student sets submission photo", (await obj(s1, `submission/${sub}/a.webp`)).length === 1 && (await photo(s1, "submission", sub)).length === 1);
ok("anon cannot list submission photos", (await as(null, "select * from content_photos where kind='submission'")).length === 0);
ok("other student cannot read submission photo", (await as(s2, "select * from content_photos where kind='submission'")).length === 0);
ok("super admin reads submission photo", (await as(sup, "select * from content_photos where kind='submission'")).length === 1);
ok("anon reads offer photos", (await as(null, "select * from content_photos where kind='offer'")).length === 2);
ok("school admin uploads campus photo", (await obj(sa1, `campus/${item}/a.webp`)).length === 1);
await deny("other school admin cannot upload campus photo", obj(sa2, `campus/${item}/b.webp`));
await deny("cannot upload outside photo folders", obj(sup, "index.json"));
ok("merchant removes offer photo", (await as(m1, "delete from content_photos where kind='offer' and entity_id=$1 returning path", [o2])).length === 1);
await db.exec("alter table auth.users add column instance_id uuid, add column aud text, add column role text, add column created_at timestamptz, add column updated_at timestamptz");
try { await db.exec(readFileSync(root + "/supabase/tests/roles_workflow_rollback.sql", "utf8")); ok("rollback test", false); }
catch (e) { ok("rollback test: " + e.message, e.message.startsWith("TEST_OK")); }
ok("rollback left no rows", (await q("select id from profiles where display_name='roles-test'")).length === 0);
console.log(fails ? fails + " failures" : "all passed");
if (fails) process.exitCode = 1;
