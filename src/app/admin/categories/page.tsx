import { saveCategory } from "@/app/admin/actions";
import { AdminForm } from "@/components/admin/AdminForm";
import { PhotoField } from "@/components/ui/PhotoField";
import { requireSuperAdminPage } from "@/lib/admin-scope";
import { loadPhotos } from "@/lib/content-photos";
import { categoryEnglishDescription } from "@/lib/i18n/localize";
import { getRequestLocale, tx } from "@/lib/i18n/server";
import { presentText } from "@/lib/i18n/to-english";
import { iconForCategorySlug } from "@/lib/illustrations";
import { createClient } from "@/lib/supabase/server";
import type { Locale } from "@/lib/i18n/config";

type Category = { id: string; slug: string; name_zh: string; name_en: string | null; description_zh: string | null; sort_order: number | null };

function Fields({ row, photoUrl = "", locale }: { row?: Category; photoUrl?: string; locale: Locale }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {row ? <input type="hidden" name="id" value={row.id} /> : null}
      <label className="block text-sm">
        {tx(locale, "中文名稱", "Chinese name")}
        <input name="name_zh" required defaultValue={row?.name_zh} className="field-input" />
      </label>
      <label className="block text-sm">
        {tx(locale, "英文名稱", "English name")}
        <input name="name_en" defaultValue={row?.name_en ?? ""} className="field-input" />
      </label>
      {row ? null : (
        <label className="block text-sm">
          {tx(locale, "英文代稱", "Slug")}
          <input name="slug" required pattern="[a-z0-9-]+" className="field-input" />
        </label>
      )}
      <label className="block text-sm">
        {tx(locale, "排序", "Sort order")}
        <input name="sort_order" type="number" defaultValue={row?.sort_order ?? 99} className="field-input" />
      </label>
      <label className="block text-sm sm:col-span-2">
        {tx(locale, "說明", "Description")}
        <input name="description_zh" defaultValue={row?.description_zh ?? ""} className="field-input" />
      </label>
      <PhotoField
        className="sm:col-span-2"
        current={photoUrl}
        fallback={row ? iconForCategorySlug(row.slug) : ""}
        label={tx(locale, "分類照片", "Category photo")}
        hint={tx(locale, "會取代首頁與優惠篩選的分類圖示。支援 JPG、PNG、WebP。", "Replaces the category icon on the home page and offer filters. JPG, PNG, and WebP are supported.")}
      />
    </div>
  );
}

export default async function AdminCategoriesPage() {
  await requireSuperAdminPage("/admin/categories");
  const locale = await getRequestLocale();
  const supabase = await createClient();
  const [{ data: rows }, photo] = await Promise.all([
    supabase.from("categories").select("id, slug, name_zh, name_en, description_zh, sort_order").order("sort_order"),
    loadPhotos(),
  ]);

  return (
    <div className="max-w-2xl space-y-8">
      <h1 className="font-serif text-3xl text-brand-deep">{tx(locale, "分類管理", "Categories")}</h1>
      <div>
        {(rows ?? []).map((row) => (
          <details key={row.id} className="border-t border-brand-deep/15 py-3">
            <summary className="cursor-pointer">
              <span className="font-serif text-lg text-brand-deep">{presentText(locale, row.name_zh, row.name_en)}</span>
              <span className="ml-3 text-sm text-brand-deep/60">{presentText(locale, row.description_zh, categoryEnglishDescription(row.slug))}</span>
              <span className="ml-3 text-sm text-brand-teal">{tx(locale, "編輯", "Edit")}</span>
            </summary>
            <div className="mt-4">
              <AdminForm action={saveCategory} submitLabel={tx(locale, "儲存分類", "Save category")}>
                <Fields row={row} photoUrl={photo("category", row.slug)} locale={locale} />
              </AdminForm>
            </div>
          </details>
        ))}
      </div>
      <section>
        <h2 className="mb-4 font-serif text-xl text-brand-deep">{tx(locale, "新增分類", "Add category")}</h2>
        <AdminForm action={saveCategory} submitLabel={tx(locale, "新增分類", "Add category")}>
          <Fields locale={locale} />
        </AdminForm>
      </section>
    </div>
  );
}
