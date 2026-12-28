import { saveUniversity } from "@/app/admin/actions";
import { AdminForm } from "@/components/admin/AdminForm";
import { requireSuperAdminPage } from "@/lib/admin-scope";
import { DUAL_TAIPEI_REGIONS } from "@/lib/data/universities";
import { getRequestLocale, tx } from "@/lib/i18n/server";
import { presentText } from "@/lib/i18n/to-english";
import { normalizeRole } from "@/lib/roles";
import { createClient } from "@/lib/supabase/server";
import type { Locale } from "@/lib/i18n/config";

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

function SchoolFields({ row, locale }: { row?: School; locale: Locale }) {
  const region = row?.region === "臺北市" ? "臺北市" : row?.region || "台北市";
  return (
    <>
      {row ? <input type="hidden" name="id" value={row.id} /> : null}
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm">
          {tx(locale, "中文名稱", "Chinese name")}
          <input name="name_zh" required defaultValue={row?.name_zh ?? ""} className="field-input" />
        </label>
        <label className="block text-sm">
          {tx(locale, "英文名稱", "English name")}
          <input name="name_en" defaultValue={row?.name_en ?? ""} className="field-input" />
        </label>
        <label className="block text-sm">
          {tx(locale, "所在縣市", "City / county")}
          <select name="region" defaultValue={region} className="field-input">
            <option value={region === "臺北市" ? "臺北市" : "台北市"}>{tx(locale, "台北市", "Taipei City")}</option>
            <option value="新北市">{tx(locale, "新北市", "New Taipei City")}</option>
          </select>
        </label>
        <label className="block text-sm">
          {tx(locale, "區域", "Area")}
          <input name="area_label_zh" defaultValue={row?.area_label_zh ?? ""} className="field-input" placeholder={tx(locale, "例如：新莊", "e.g. Xinzhuang")} />
        </label>
        <label className="block text-sm">
          {tx(locale, "學校信箱網域", "School email domain")}
          <input name="email_domain" defaultValue={row?.email_domain ?? ""} className="field-input" placeholder="example.edu.tw" />
        </label>
        {row ? null : (
          <label className="block text-sm">
            {tx(locale, "英文代稱", "Slug")}
            <input name="slug" className="field-input" placeholder={tx(locale, "例如：fju", "e.g. fju")} />
          </label>
        )}
      </div>
      <div className="flex flex-wrap gap-5">
        <label className="inline-flex items-center gap-2 text-sm">
          <input name="is_active" type="checkbox" defaultChecked={row ? Boolean(row.is_active) : true} /> {tx(locale, "開放使用", "Open for use")}
        </label>
        <label className="inline-flex items-center gap-2 text-sm">
          <input name="explore_open" type="checkbox" defaultChecked={Boolean(row?.explore_open)} /> {tx(locale, "開放校園探索", "Open campus explore")}
        </label>
      </div>
    </>
  );
}

export default async function AdminUniversitiesPage() {
  await requireSuperAdminPage("/admin/universities");
  const locale = await getRequestLocale();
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
      <h1 className="font-serif text-3xl text-brand-deep">{tx(locale, "學校資料管理", "Schools")}</h1>
      <p className="mt-2 text-sm text-brand-deep/65">
        {tx(
          locale,
          `目前共 ${rows?.length ?? 0} 所學校。停用的學校不會出現在註冊與優惠設定中。`,
          `${rows?.length ?? 0} schools. Disabled schools do not appear in registration or offer settings.`,
        )}
      </p>

      <details className="mt-6 rounded-2xl border border-brand-deep/10 bg-brand-surface px-4 py-3">
        <summary className="cursor-pointer text-sm font-medium text-brand-deep">{tx(locale, "＋ 新增學校", "+ Add school")}</summary>
        <div className="mt-4">
          <AdminForm action={saveUniversity} submitLabel={tx(locale, "新增學校", "Add school")}>
            <SchoolFields locale={locale} />
          </AdminForm>
        </div>
      </details>

      <div className="mt-6">
        {((rows ?? []) as School[]).map((row) => (
          <details key={row.id} className="border-t border-brand-deep/15 py-3 text-sm">
            <summary className="cursor-pointer">
              <span className="font-serif text-lg text-brand-deep">{presentText(locale, row.name_zh, row.name_en)}</span>
              <span className="ml-3 text-brand-deep/55">
                {presentText(locale, row.region)} · {tx(locale, "管理員", "Admins")} {adminCount.get(row.id) ?? 0} {tx(locale, "位", "")} · {tx(locale, "學生", "Students")} {studentCount.get(row.id) ?? 0} {tx(locale, "位", "")}
                {row.is_active ? "" : ` · ${tx(locale, "已停用", "Disabled")}`}
              </span>
            </summary>
            <div className="mt-4">
              <AdminForm action={saveUniversity} submitLabel={tx(locale, "儲存學校資料", "Save school")}>
                <SchoolFields row={row} locale={locale} />
              </AdminForm>
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
