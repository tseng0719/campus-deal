import { saveUniversity } from "@/app/admin/actions";
import { AdminForm } from "@/components/admin/AdminForm";
import { requireSuperAdminPage } from "@/lib/admin-scope";
import { DUAL_TAIPEI_REGIONS } from "@/lib/data/universities";
import { createClient } from "@/lib/supabase/server";

export default async function AdminUniversitiesPage() {
  await requireSuperAdminPage("/admin/universities");
  const supabase = await createClient();
  const [{ data: rows }, { data: admins }] = await Promise.all([
    supabase
      .from("universities")
      .select("id, name_zh, name_en, region, email_domain, is_active")
      .in("region", [...DUAL_TAIPEI_REGIONS])
      .order("name_zh"),
    supabase.from("profiles").select("university_id").eq("role", "admin").not("university_id", "is", null),
  ]);
  const adminCount = new Map<string, number>();
  for (const admin of admins ?? []) adminCount.set(admin.university_id, (adminCount.get(admin.university_id) ?? 0) + 1);

  return (
    <div className="max-w-2xl">
      <h1 className="font-serif text-3xl text-brand-deep">學校管理</h1>
      <div className="mt-8">
        {(rows ?? []).map((row) => (
          <details key={row.id} className="border-t border-brand-deep/15 py-3 text-sm">
            <summary className="cursor-pointer">
              <span className="font-serif text-lg text-brand-deep">{row.name_zh}</span>
              <span className="ml-3 text-brand-deep/55">
                {row.region} · 管理員 {adminCount.get(row.id) ?? 0} 位{row.is_active ? "" : " · 已停用"}
              </span>
            </summary>
            <div className="mt-4">
              <AdminForm action={saveUniversity} submitLabel="儲存學校資料">
                <input type="hidden" name="id" value={row.id} />
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block text-sm">
                    中文名稱
                    <input name="name_zh" required defaultValue={row.name_zh} className="field-input" />
                  </label>
                  <label className="block text-sm">
                    英文名稱
                    <input name="name_en" defaultValue={row.name_en ?? ""} className="field-input" />
                  </label>
                  <label className="block text-sm">
                    學校信箱網域
                    <input name="email_domain" defaultValue={row.email_domain ?? ""} className="field-input" />
                  </label>
                </div>
                <label className="inline-flex items-center gap-2 text-sm">
                  <input name="is_active" type="checkbox" defaultChecked={Boolean(row.is_active)} /> 開放使用
                </label>
              </AdminForm>
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
