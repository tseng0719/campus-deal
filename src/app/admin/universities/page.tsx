import { saveUniversity } from "@/app/admin/actions";
import { AdminForm } from "@/components/admin/AdminForm";
import { requireSuperAdminPage } from "@/lib/admin-scope";
import { DUAL_TAIPEI_REGIONS } from "@/lib/data/universities";
import { normalizeRole } from "@/lib/roles";
import { createClient } from "@/lib/supabase/server";

type School = {
  id: string;
  name_zh: string;
  name_en: string | null;
  region: string | null;
  email_domain: string | null;
  area_label_zh: string | null;
  is_active: boolean;
  explore_open: boolean | null;
};

function SchoolFields({ row }: { row?: School }) {
  const region = row?.region === "臺北市" ? "臺北市" : row?.region || "台北市";
  return (
    <>
      {row ? <input type="hidden" name="id" value={row.id} /> : null}
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm">
          中文名稱
          <input name="name_zh" required defaultValue={row?.name_zh ?? ""} className="field-input" />
        </label>
        <label className="block text-sm">
          英文名稱
          <input name="name_en" defaultValue={row?.name_en ?? ""} className="field-input" />
        </label>
        <label className="block text-sm">
          所在縣市
          <select name="region" defaultValue={region} className="field-input">
            <option value={region === "臺北市" ? "臺北市" : "台北市"}>台北市</option>
            <option value="新北市">新北市</option>
          </select>
        </label>
        <label className="block text-sm">
          區域
          <input name="area_label_zh" defaultValue={row?.area_label_zh ?? ""} className="field-input" placeholder="例如：新莊" />
        </label>
        <label className="block text-sm">
          學校信箱網域
          <input name="email_domain" defaultValue={row?.email_domain ?? ""} className="field-input" placeholder="example.edu.tw" />
        </label>
        {row ? null : (
          <label className="block text-sm">
            英文代稱
            <input name="slug" className="field-input" placeholder="例如：fju" />
          </label>
        )}
      </div>
      <div className="flex flex-wrap gap-5">
        <label className="inline-flex items-center gap-2 text-sm">
          <input name="is_active" type="checkbox" defaultChecked={row ? Boolean(row.is_active) : true} /> 開放使用
        </label>
        <label className="inline-flex items-center gap-2 text-sm">
          <input name="explore_open" type="checkbox" defaultChecked={Boolean(row?.explore_open)} /> 開放校園探索
        </label>
      </div>
    </>
  );
}

export default async function AdminUniversitiesPage() {
  await requireSuperAdminPage("/admin/universities");
  const supabase = await createClient();
  const [{ data: rows }, { data: profiles }] = await Promise.all([
    supabase
      .from("universities")
      .select("id, name_zh, name_en, region, email_domain, area_label_zh, is_active, explore_open")
      .in("region", [...DUAL_TAIPEI_REGIONS])
      .order("name_zh"),
    supabase.from("profiles").select("role, university_id").not("university_id", "is", null),
  ]);
  const adminCount = new Map<string, number>();
  const studentCount = new Map<string, number>();
  for (const profile of profiles ?? []) {
    const role = normalizeRole(profile.role, profile.university_id);
    const target = role === "university_admin" ? adminCount : role === "student" ? studentCount : null;
    target?.set(profile.university_id, (target.get(profile.university_id) ?? 0) + 1);
  }

  return (
    <div className="max-w-2xl">
      <h1 className="font-serif text-3xl text-brand-deep">學校資料管理</h1>
      <p className="mt-2 text-sm text-brand-deep/65">目前共 {rows?.length ?? 0} 所學校。停用的學校不會出現在註冊與優惠設定中。</p>

      <details className="mt-6 rounded-2xl border border-brand-deep/10 bg-brand-surface px-4 py-3">
        <summary className="cursor-pointer text-sm font-medium text-brand-deep">＋ 新增學校</summary>
        <div className="mt-4">
          <AdminForm action={saveUniversity} submitLabel="新增學校">
            <SchoolFields />
          </AdminForm>
        </div>
      </details>

      <div className="mt-6">
        {((rows ?? []) as School[]).map((row) => (
          <details key={row.id} className="border-t border-brand-deep/15 py-3 text-sm">
            <summary className="cursor-pointer">
              <span className="font-serif text-lg text-brand-deep">{row.name_zh}</span>
              <span className="ml-3 text-brand-deep/55">
                {row.region} · 管理員 {adminCount.get(row.id) ?? 0} 位 · 學生 {studentCount.get(row.id) ?? 0} 位
                {row.is_active ? "" : " · 已停用"}
              </span>
            </summary>
            <div className="mt-4">
              <AdminForm action={saveUniversity} submitLabel="儲存學校資料">
                <SchoolFields row={row} />
              </AdminForm>
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
