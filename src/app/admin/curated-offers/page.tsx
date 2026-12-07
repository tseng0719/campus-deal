import Link from "next/link";
import { upsertCuratedOffer } from "@/app/admin/actions";
import { AdminForm } from "@/components/admin/AdminForm";
import { createClient } from "@/lib/supabase/server";

export default async function AdminCuratedOffersPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>;
}) {
  const { edit } = await searchParams;
  const supabase = await createClient();
  const [{ data: brands }, { data: categories }, { data: offers }, editingResult] =
    await Promise.all([
      supabase.from("brands").select("id, name_zh").eq("kind", "public_info").order("name_zh"),
      supabase.from("categories").select("id, name_zh").order("sort_order"),
      supabase
        .from("offers")
        .select("id, title, status, source_url, last_verified_at, external_click_count, brands(name_zh)")
        .eq("source_type", "admin_curated")
        .order("updated_at", { ascending: false }),
      edit
        ? supabase
            .from("offers")
            .select("id, title, slug, subtitle, description, discount_label, brand_id, category_id, source_url, redemption_type, eligibility, how_to_use, region_note, official_promo_code, starts_at, ends_at, last_verified_at, status, is_featured, terms")
            .eq("id", edit)
            .eq("source_type", "admin_curated")
            .maybeSingle()
        : Promise.resolve({ data: null }),
    ]);
  const editing = editingResult.data;

  return (
    <div className="space-y-10">
      <div>
        <div className="flex items-baseline justify-between gap-4">
          <h1 className="font-serif text-3xl text-brand-deep">
            {editing ? `編輯：${editing.title}` : "官方優惠管理"}
          </h1>
          {editing ? (
            <Link href="/admin/curated-offers" className="text-sm text-brand-teal">
              改為新增
            </Link>
          ) : null}
        </div>
        <p className="mt-2 text-sm text-brand-deep/65">
          管理員可獨立建立品牌優惠資訊，不需該品牌註冊商家帳號。不可產生平台優惠券或核銷。
        </p>
      </div>

      <AdminForm key={editing?.id ?? "new"} action={upsertCuratedOffer} submitLabel={editing ? "儲存修改" : "新增官方優惠"}>
        <input type="hidden" name="id" value={editing?.id ?? ""} />
        <div className="grid gap-4 md:grid-cols-2">
          <label className="block text-sm md:col-span-2">
            標題
            <input
              name="title"
              required
              defaultValue={editing?.title ?? ""}
              className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5"
            />
          </label>
          <label className="block text-sm">
            slug
            <input
              name="slug"
              required
              defaultValue={editing?.slug ?? ""}
              className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5"
            />
          </label>
          <label className="block text-sm">
            折扣標示
            <input
              name="discount_label"
              required
              defaultValue={editing?.discount_label ?? ""}
              className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5"
            />
          </label>
          <label className="block text-sm">
            品牌
            <select
              name="brand_id"
              required
              defaultValue={editing?.brand_id ?? ""}
              className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5"
            >
              <option value="">請選擇</option>
              {(brands ?? []).map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name_zh}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            分類
            <select
              name="category_id"
              defaultValue={editing?.category_id ?? ""}
              className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5"
            >
              <option value="">請選擇</option>
              {(categories ?? []).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name_zh}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm md:col-span-2">
            來源網址
            <input
              name="source_url"
              required
              defaultValue={editing?.source_url ?? ""}
              className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5"
            />
          </label>
          <label className="block text-sm">
            使用方式
            <select
              name="redemption_type"
              defaultValue={editing?.redemption_type ?? "external_link"}
              className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5"
            >
              <option value="external_link">前往官方網站</option>
              <option value="howto">查看使用方式</option>
              <option value="show_student_id">出示學生證</option>
              <option value="official_code">官方優惠碼</option>
            </select>
          </label>
          <label className="block text-sm">
            狀態
            <select
              name="status"
              defaultValue={editing?.status ?? "draft"}
              className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5"
            >
              <option value="draft">草稿</option>
              <option value="published">上架</option>
              <option value="archived">下架／失效</option>
            </select>
          </label>
          <label className="block text-sm">
            開始日
            <input
              type="date"
              name="starts_at"
              defaultValue={editing?.starts_at?.slice(0, 10) ?? ""}
              className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5"
            />
          </label>
          <label className="block text-sm">
            截止日（可空白＝依官方公告）
            <input
              type="date"
              name="ends_at"
              defaultValue={editing?.ends_at?.slice(0, 10) ?? ""}
              className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5"
            />
          </label>
          <label className="block text-sm">
            最後查證日
            <input
              type="date"
              name="last_verified_at"
              defaultValue={editing?.last_verified_at?.slice(0, 10) ?? "2026-12-06"}
              className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5"
            />
          </label>
          <label className="block text-sm">
            官方優惠碼（選填）
            <input
              name="official_promo_code"
              defaultValue={editing?.official_promo_code ?? ""}
              className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5"
            />
          </label>
        </div>
        <label className="block text-sm">
          摘要
          <input
            name="subtitle"
            defaultValue={editing?.subtitle ?? ""}
            className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5"
          />
        </label>
        <label className="block text-sm">
          內容說明
          <textarea
            name="description"
            rows={4}
            defaultValue={editing?.description ?? ""}
            className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5"
          />
        </label>
        <label className="block text-sm">
          適用資格
          <textarea
            name="eligibility"
            rows={2}
            defaultValue={editing?.eligibility ?? ""}
            className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5"
          />
        </label>
        <label className="block text-sm">
          使用方式說明
          <textarea
            name="how_to_use"
            rows={2}
            defaultValue={editing?.how_to_use ?? ""}
            className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5"
          />
        </label>
        <label className="block text-sm">
          適用地區
          <input
            name="region_note"
            defaultValue={editing?.region_note ?? "台灣"}
            className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5"
          />
        </label>
        <label className="block text-sm">
          注意事項（一行一則）
          <textarea
            name="terms"
            rows={3}
            defaultValue={Array.isArray(editing?.terms) ? editing.terms.join("\n") : ""}
            className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5"
          />
        </label>
        <label className="block text-sm">
          查證備註
          <input
            name="verify_note"
            defaultValue="後台新增／更新查證"
            className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5"
          />
        </label>
        <label className="inline-flex items-center gap-2 text-sm">
          <input name="is_featured" type="checkbox" defaultChecked={Boolean(editing?.is_featured)} /> 置頂／精選編排
        </label>
      </AdminForm>

      <div>
        <h2 className="font-serif text-xl text-brand-deep">官方優惠列表</h2>
        <ul className="mt-4 space-y-4">
          {(offers ?? []).map((offer) => {
            const brandRelation = offer.brands as
              | { name_zh?: string }
              | { name_zh?: string }[]
              | null;
            const brandName = Array.isArray(brandRelation)
              ? brandRelation[0]?.name_zh
              : brandRelation?.name_zh;
            return (
              <li key={offer.id} className="border-t border-brand-deep/15 pt-3 text-sm">
                <p className="font-serif text-lg text-brand-deep">
                  {offer.title}
                  <Link href={`/admin/curated-offers?edit=${offer.id}`} className="ml-3 font-sans text-sm text-brand-teal">
                    編輯
                  </Link>
                </p>
                <p className="text-brand-deep/60">
                  {brandName ?? "—"} · {offer.status} · 點擊{" "}
                  {offer.external_click_count ?? 0} · 查證{" "}
                  {offer.last_verified_at?.slice(0, 10) ?? "—"}
                </p>
                <a
                  href={offer.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-brand-teal"
                >
                  來源網址
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
