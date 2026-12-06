import { upsertCampusExploreItem } from "@/app/admin/actions";
import { AdminForm } from "@/components/admin/AdminForm";
import {
  fetchAdminExploreItems,
  fetchExploreAreas,
  fetchExploreCategories,
} from "@/lib/data/campus-explore";
import { fetchUniversities } from "@/lib/data/universities";

export default async function AdminCampusExplorePage() {
  const [universities, categories, items] = await Promise.all([
    fetchUniversities(),
    fetchExploreCategories(),
    fetchAdminExploreItems(),
  ]);
  const fju = universities.find((u) => u.slug === "fju");
  const areas = fju ? await fetchExploreAreas(fju.id) : [];

  return (
    <div className="space-y-10">
      <div>
        <h1 className="font-serif text-3xl text-brand-ink">校園優惠管理</h1>
        <p className="mt-2 text-sm text-brand-muted">
          管理員可蒐集並上架真實存在的公開學生優惠，不必等待店家註冊。請明確區分「公開優惠資訊」與「平台合作優惠」；不可虛構優惠或合作關係。
        </p>
      </div>

      <div className="border-2 border-brand-deep/15 bg-brand-cream p-5 md:p-6">
        <h2 className="font-serif text-xl text-brand-ink">新增／編輯學生優惠</h2>
        <div className="mt-4">
          <AdminForm action={upsertCampusExploreItem} submitLabel="儲存校園優惠">
            <input type="hidden" name="id" value="" />
            <div className="grid gap-4 md:grid-cols-2">
              <label className="block text-sm">
                適用學校
                <select
                  name="university_id"
                  required
                  defaultValue={fju?.id ?? ""}
                  className="mt-1.5 w-full border-2 border-brand-deep/20 bg-brand-cream px-3 py-2.5"
                >
                  <option value="">請選擇</option>
                  {universities.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.nameZh}
                      {u.exploreOpen ? "" : "（尚未開放）"}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-sm">
                分類
                <select
                  name="category_id"
                  required
                  className="mt-1.5 w-full border-2 border-brand-deep/20 bg-brand-cream px-3 py-2.5"
                >
                  <option value="">請選擇</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nameZh}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-sm">
                生活圈區域
                <select
                  name="area_id"
                  className="mt-1.5 w-full border-2 border-brand-deep/20 bg-brand-cream px-3 py-2.5"
                >
                  <option value="">未指定</option>
                  {areas.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.nameZh}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-sm">
                發布狀態
                <select
                  name="status"
                  defaultValue="draft"
                  className="mt-1.5 w-full border-2 border-brand-deep/20 bg-brand-cream px-3 py-2.5"
                >
                  <option value="draft">草稿（不公開）</option>
                  <option value="published">已發布</option>
                  <option value="archived">封存</option>
                </select>
              </label>
              <label className="block text-sm">
                優惠標題
                <input
                  name="name_zh"
                  required
                  className="mt-1.5 w-full border-2 border-brand-deep/20 bg-brand-cream px-3 py-2.5"
                />
              </label>
              <label className="block text-sm">
                slug
                <input
                  name="slug"
                  required
                  className="mt-1.5 w-full border-2 border-brand-deep/20 bg-brand-cream px-3 py-2.5"
                />
              </label>
              <label className="block text-sm">
                店家／品牌名稱
                <input
                  name="brand_name_zh"
                  className="mt-1.5 w-full border-2 border-brand-deep/20 bg-brand-cream px-3 py-2.5"
                />
              </label>
              <label className="block text-sm">
                折扣／學生價標示（視覺重點）
                <input
                  name="discount_label"
                  placeholder="例如 免費、9折、學生價 NT$90"
                  className="mt-1.5 w-full border-2 border-brand-deep/20 bg-brand-cream px-3 py-2.5"
                />
              </label>
              <label className="block text-sm">
                優惠類型
                <select
                  name="deal_kind"
                  defaultValue="public_info"
                  className="mt-1.5 w-full border-2 border-brand-deep/20 bg-brand-cream px-3 py-2.5"
                >
                  <option value="public_info">公開優惠資訊</option>
                  <option value="partner">平台合作優惠</option>
                </select>
              </label>
              <label className="block text-sm">
                搜尋關鍵字
                <input
                  name="search_text"
                  className="mt-1.5 w-full border-2 border-brand-deep/20 bg-brand-cream px-3 py-2.5"
                />
              </label>
              <label className="block text-sm md:col-span-2">
                優惠內容摘要
                <textarea
                  name="summary_zh"
                  rows={2}
                  className="mt-1.5 w-full border-2 border-brand-deep/20 bg-brand-cream px-3 py-2.5"
                />
              </label>
              <label className="block text-sm md:col-span-2">
                詳細說明
                <textarea
                  name="description_zh"
                  rows={4}
                  className="mt-1.5 w-full border-2 border-brand-deep/20 bg-brand-cream px-3 py-2.5"
                />
              </label>
              <label className="block text-sm md:col-span-2">
                適用條件
                <textarea
                  name="eligibility_zh"
                  rows={2}
                  className="mt-1.5 w-full border-2 border-brand-deep/20 bg-brand-cream px-3 py-2.5"
                />
              </label>
              <label className="block text-sm md:col-span-2">
                使用方式
                <textarea
                  name="how_to_use_zh"
                  rows={2}
                  className="mt-1.5 w-full border-2 border-brand-deep/20 bg-brand-cream px-3 py-2.5"
                />
              </label>
              <label className="block text-sm md:col-span-2">
                優惠期限說明
                <input
                  name="period_note_zh"
                  placeholder="例如 即日起至 2026/12/31，或依官方公告"
                  className="mt-1.5 w-full border-2 border-brand-deep/20 bg-brand-cream px-3 py-2.5"
                />
              </label>
              <label className="block text-sm">
                地址
                <input
                  name="address"
                  className="mt-1.5 w-full border-2 border-brand-deep/20 bg-brand-cream px-3 py-2.5"
                />
              </label>
              <label className="block text-sm">
                營業時間
                <input
                  name="open_hours"
                  className="mt-1.5 w-full border-2 border-brand-deep/20 bg-brand-cream px-3 py-2.5"
                />
              </label>
              <label className="block text-sm">
                緯度
                <input
                  name="lat"
                  className="mt-1.5 w-full border-2 border-brand-deep/20 bg-brand-cream px-3 py-2.5"
                />
              </label>
              <label className="block text-sm">
                經度
                <input
                  name="lng"
                  className="mt-1.5 w-full border-2 border-brand-deep/20 bg-brand-cream px-3 py-2.5"
                />
              </label>
              <label className="block text-sm">
                官方來源網址
                <input
                  name="source_url"
                  type="url"
                  className="mt-1.5 w-full border-2 border-brand-deep/20 bg-brand-cream px-3 py-2.5"
                />
              </label>
              <label className="block text-sm">
                資訊查證日期
                <input
                  name="verified_at"
                  type="date"
                  className="mt-1.5 w-full border-2 border-brand-deep/20 bg-brand-cream px-3 py-2.5"
                />
              </label>
              <label className="block text-sm">
                價格補充說明
                <input
                  name="price_range"
                  placeholder="可與折扣標示相同或補充細節"
                  className="mt-1.5 w-full border-2 border-brand-deep/20 bg-brand-cream px-3 py-2.5"
                />
              </label>
              <label className="block text-sm">
                英文名稱
                <input
                  name="name_en"
                  className="mt-1.5 w-full border-2 border-brand-deep/20 bg-brand-cream px-3 py-2.5"
                />
              </label>
              <label className="block text-sm md:col-span-2">
                封面圖片 URL
                <input
                  name="cover_image_url"
                  className="mt-1.5 w-full border-2 border-brand-deep/20 bg-brand-cream px-3 py-2.5"
                />
              </label>
              <label className="block text-sm md:col-span-2">
                圖片授權來源
                <input
                  name="image_credit"
                  className="mt-1.5 w-full border-2 border-brand-deep/20 bg-brand-cream px-3 py-2.5"
                />
              </label>
            </div>
          </AdminForm>
        </div>
      </div>

      <div>
        <h2 className="font-serif text-xl text-brand-ink">現有校園優惠</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead className="border-b-2 border-brand-deep/20 text-brand-muted">
              <tr>
                <th className="py-2 pr-3">名稱</th>
                <th className="py-2 pr-3">分類</th>
                <th className="py-2 pr-3">區域</th>
                <th className="py-2 pr-3">狀態</th>
                <th className="py-2">查證</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="border-b border-brand-deep/10">
                  <td className="py-3 pr-3 text-brand-ink">{item.nameZh}</td>
                  <td className="py-3 pr-3">{item.categoryNameZh}</td>
                  <td className="py-3 pr-3">{item.areaNameZh || "—"}</td>
                  <td className="py-3 pr-3">{item.status}</td>
                  <td className="py-3">{item.verifiedAt || "—"}</td>
                </tr>
              ))}
              {!items.length ? (
                <tr>
                  <td colSpan={5} className="py-8 text-brand-muted">
                    尚無校園優惠。請先以草稿新增真實公開優惠，查證完成後再上架。
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
