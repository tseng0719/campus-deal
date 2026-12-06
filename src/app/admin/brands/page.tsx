import { upsertBrand } from "@/app/admin/actions";
import { AdminForm } from "@/components/admin/AdminForm";
import { createClient } from "@/lib/supabase/server";

export default async function AdminBrandsPage() {
  const supabase = await createClient();
  const { data: brands } = await supabase
    .from("brands")
    .select("*")
    .order("name_zh");

  return (
    <div className="space-y-10">
      <div>
        <h1 className="font-serif text-3xl text-brand-deep">品牌資料管理</h1>
        <p className="mt-2 text-sm text-brand-deep/65">
          公開資訊品牌可由此建立。正式合作商家請走商家審核，不可直接標示為合作商家。
        </p>
      </div>

      <AdminForm action={upsertBrand} submitLabel="新增公開資訊品牌">
        <div className="grid gap-4 md:grid-cols-2">
          <label className="block text-sm">
            品牌名稱（中）
            <input
              name="name_zh"
              required
              className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5"
            />
          </label>
          <label className="block text-sm">
            品牌名稱（英）
            <input
              name="name_en"
              className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5"
            />
          </label>
          <label className="block text-sm">
            slug
            <input
              name="slug"
              required
              className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5"
            />
          </label>
          <label className="block text-sm">
            官方網站
            <input
              name="website_url"
              className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5"
            />
          </label>
        </div>
        <input type="hidden" name="kind" value="public_info" />
        <label className="block text-sm">
          簡介
          <textarea
            name="short_description"
            rows={3}
            className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5"
          />
        </label>
        <label className="inline-flex items-center gap-2 text-sm">
          <input name="is_published" type="checkbox" defaultChecked /> 公開顯示
        </label>
      </AdminForm>

      <div>
        <h2 className="font-serif text-xl text-brand-deep">現有品牌</h2>
        <ul className="mt-4 space-y-3">
          {(brands ?? []).map((brand) => (
            <li
              key={brand.id}
              className="border-t border-brand-deep/15 pt-3 text-sm"
            >
              <p className="font-serif text-lg text-brand-deep">{brand.name_zh}</p>
              <p className="text-brand-deep/60">
                {brand.kind === "partner_merchant"
                  ? "正式合作商家"
                  : "公開資訊品牌"}{" "}
                · {brand.website_url || "無網址"}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
