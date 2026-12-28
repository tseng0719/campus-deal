import { upsertBrand } from "@/app/admin/actions";
import { AdminForm } from "@/components/admin/AdminForm";
import { ContentPhoto } from "@/components/ui/ContentPhoto";
import { PhotoField } from "@/components/ui/PhotoField";
import { requireSuperAdminPage } from "@/lib/admin-scope";
import { loadPhotos } from "@/lib/content-photos";
import { getRequestLocale, tx } from "@/lib/i18n/server";
import { presentText } from "@/lib/i18n/to-english";
import { createClient } from "@/lib/supabase/server";
import type { Locale } from "@/lib/i18n/config";

type BrandRow = {
  id: string;
  name_zh: string;
  name_en: string | null;
  slug: string;
  kind: string;
  website_url: string | null;
  short_description: string | null;
  is_published: boolean | null;
};

function BrandFields({ row, photoUrl = "", locale }: { row?: BrandRow; photoUrl?: string; locale: Locale }) {
  return (
    <>
      {row ? <input type="hidden" name="id" value={row.id} /> : <input type="hidden" name="kind" value="public_info" />}
      <PhotoField current={photoUrl} label={tx(locale, "品牌照片", "Brand photo")} hint={tx(locale, "會顯示在這個品牌的優惠頁面。支援 JPG、PNG、WebP。", "Shown on this brand's offer pages. JPG, PNG, and WebP are supported.")} />
      <div className="grid gap-4 md:grid-cols-2">
        <label className="block text-sm">
          {tx(locale, "品牌名稱（中）", "Brand name (Chinese)")}
          <input name="name_zh" required defaultValue={row?.name_zh ?? ""} className="field-input" />
        </label>
        <label className="block text-sm">
          {tx(locale, "品牌名稱（英）", "Brand name (English)")}
          <input name="name_en" defaultValue={row?.name_en ?? ""} className="field-input" />
        </label>
        <label className="block text-sm">
          slug
          <input name="slug" required defaultValue={row?.slug ?? ""} className="field-input" />
        </label>
        <label className="block text-sm">
          {tx(locale, "官方網站", "Official website")}
          <input name="website_url" defaultValue={row?.website_url ?? ""} className="field-input" />
        </label>
      </div>
      <label className="block text-sm">
        {tx(locale, "簡介", "Description")}
        <textarea name="short_description" rows={3} defaultValue={row?.short_description ?? ""} className="field-input" />
      </label>
      <label className="inline-flex items-center gap-2 text-sm">
        <input name="is_published" type="checkbox" defaultChecked={row ? Boolean(row.is_published) : true} /> {tx(locale, "公開顯示", "Show publicly")}
      </label>
    </>
  );
}

export default async function AdminBrandsPage() {
  await requireSuperAdminPage("/admin/brands");
  const locale = await getRequestLocale();
  const supabase = await createClient();
  const [{ data }, photo] = await Promise.all([supabase.from("brands").select("*").order("name_zh"), loadPhotos()]);
  const brands = (data ?? []) as BrandRow[];

  return (
    <div className="space-y-10">
      <div>
        <h1 className="font-serif text-3xl text-brand-deep">{tx(locale, "品牌資料管理", "Brands")}</h1>
        <p className="mt-2 text-sm text-brand-deep/65">
          {tx(
            locale,
            "公開資訊品牌可由此建立。正式合作商家請走商家審核，不可直接標示為合作商家。",
            "Create public-info brands here. Official partner shops must go through merchant review and cannot be marked as partners from this page.",
          )}
        </p>
      </div>

      <AdminForm action={upsertBrand} submitLabel={tx(locale, "新增公開資訊品牌", "Add public-info brand")}>
        <BrandFields locale={locale} />
      </AdminForm>

      <div>
        <h2 className="font-serif text-xl text-brand-deep">{tx(locale, "現有品牌", "Existing brands")}</h2>
        <div className="mt-4">
          {brands.map((brand) => {
            const photoUrl = photo("brand", brand.id);
            return (
              <details key={brand.id} className="border-t border-brand-deep/15 py-3 text-sm">
                <summary className="cursor-pointer">
                  <span className="inline-flex w-[calc(100%-1.5rem)] items-center gap-3 align-middle">
                    <ContentPhoto src={photoUrl} alt="" className="h-10 w-10 rounded-full" sizes="40px" />
                    <span className="min-w-0 flex-1">
                      <span className="block font-serif text-lg text-brand-deep">{presentText(locale, brand.name_zh, brand.name_en)}</span>
                      <span className="block truncate text-brand-deep/60">
                        {brand.kind === "partner_merchant" ? tx(locale, "正式合作商家", "Official partner shop") : tx(locale, "公開資訊品牌", "Public-info brand")} · {brand.website_url || tx(locale, "無網址", "No URL")}
                        {brand.is_published ? "" : ` · ${tx(locale, "未公開", "Hidden")}`}
                      </span>
                    </span>
                    <span className="shrink-0 text-brand-teal">{tx(locale, "編輯", "Edit")}</span>
                  </span>
                </summary>
                <div className="mt-4">
                  <AdminForm action={upsertBrand} submitLabel={tx(locale, "儲存品牌", "Save brand")}>
                    <BrandFields row={brand} photoUrl={photoUrl} locale={locale} />
                  </AdminForm>
                </div>
              </details>
            );
          })}
        </div>
      </div>
    </div>
  );
}
