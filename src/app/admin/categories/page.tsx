import { saveCategory } from "@/app/admin/actions";
import { AdminForm } from "@/components/admin/AdminForm";
import { requireSuperAdminPage } from "@/lib/admin-scope";
import { createClient } from "@/lib/supabase/server";

type Category = { id: string; slug: string; name_zh: string; name_en: string | null; description_zh: string | null; sort_order: number | null };

function Fields({ row }: { row?: Category }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {row ? <input type="hidden" name="id" value={row.id} /> : null}
      <label className="block text-sm">
        中文名稱
        <input name="name_zh" required defaultValue={row?.name_zh} className="field-input" />
      </label>
      <label className="block text-sm">
        英文名稱
        <input name="name_en" defaultValue={row?.name_en ?? ""} className="field-input" />
      </label>
      {row ? null : (
        <label className="block text-sm">
          英文代稱
          <input name="slug" required pattern="[a-z0-9-]+" className="field-input" />
        </label>
      )}
      <label className="block text-sm">
        排序
        <input name="sort_order" type="number" defaultValue={row?.sort_order ?? 99} className="field-input" />
      </label>
      <label className="block text-sm sm:col-span-2">
        說明
        <input name="description_zh" defaultValue={row?.description_zh ?? ""} className="field-input" />
      </label>
    </div>
  );
}

export default async function AdminCategoriesPage() {
  await requireSuperAdminPage("/admin/categories");
  const supabase = await createClient();
  const { data: rows } = await supabase
    .from("categories")
    .select("id, slug, name_zh, name_en, description_zh, sort_order")
    .order("sort_order");

  return (
    <div className="max-w-2xl space-y-8">
      <h1 className="font-serif text-3xl text-brand-deep">分類管理</h1>
      <div>
        {(rows ?? []).map((row) => (
          <details key={row.id} className="border-t border-brand-deep/15 py-3">
            <summary className="cursor-pointer">
              <span className="font-serif text-lg text-brand-deep">{row.name_zh}</span>
              <span className="ml-3 text-sm text-brand-deep/60">{row.description_zh}</span>
            </summary>
            <div className="mt-4">
              <AdminForm action={saveCategory} submitLabel="儲存分類">
                <Fields row={row} />
              </AdminForm>
            </div>
          </details>
        ))}
      </div>
      <section>
        <h2 className="mb-4 font-serif text-xl text-brand-deep">新增分類</h2>
        <AdminForm action={saveCategory} submitLabel="新增分類">
          <Fields />
        </AdminForm>
      </section>
    </div>
  );
}
