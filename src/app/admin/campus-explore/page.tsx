import Link from "next/link";
import { deleteCampusBenefit, upsertCampusExploreItem } from "@/app/admin/actions";
import { DeleteRecordButton } from "@/components/admin/DeleteRecordButton";
import { AddressAutocomplete } from "@/components/admin/AddressAutocomplete";
import { AdminForm } from "@/components/admin/AdminForm";
import {
  CampusDealList,
  type CampusDealListItem,
} from "@/components/admin/CampusDealList";
import { Field, FormSection, inputClass } from "@/components/admin/FormParts";
import { PhotoField } from "@/components/ui/PhotoField";
import { resolveDealCover } from "@/lib/campus-deal-media";
import { isUploadedPhoto } from "@/lib/content-photo-url";
import {
  fetchAdminExploreItems,
  fetchExploreAreas,
  fetchExploreCategories,
} from "@/lib/data/campus-explore";
import { fetchUniversities } from "@/lib/data/universities";
import { requireAdminPage } from "@/lib/admin-scope";
import { hasGoogleMapsKey } from "@/lib/google-maps";
import { mapTargetFor } from "@/lib/campus-explore-utils";

export default async function AdminCampusExplorePage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string; school?: string }>;
}) {
  const { edit, school: requestedSchool } = await searchParams;
  const scope = await requireAdminPage("/admin/campus-explore");
  const [universities, categories, items] = await Promise.all([
    fetchUniversities(),
    fetchExploreCategories(),
    fetchAdminExploreItems(),
  ]);
  const requested = items.find((item) => item.id === edit);
  const schoolId =
    scope.universityId ||
    requested?.universityId ||
    universities.find((u) => u.id === requestedSchool)?.id ||
    universities.find((u) => u.slug === "fju")?.id ||
    universities[0]?.id ||
    "";
  const visible = items.filter((item) => item.universityId === schoolId);
  const editing = edit ? visible.find((item) => item.id === edit) ?? null : null;
  const areas = schoolId ? await fetchExploreAreas(schoolId) : [];
  const placesEnabled = hasGoogleMapsKey();
  const school = universities.find((u) => u.id === schoolId);
  const superSchool = scope.universityId ? undefined : schoolId;

  const listItems: CampusDealListItem[] = visible.map((item) => ({
    id: item.id,
    nameZh: item.nameZh,
    status: item.status,
    categoryNameZh: item.categoryNameZh ?? "",
    verifiedAt: item.verifiedAt?.slice(0, 10) ?? "",
    hasMap: Boolean(mapTargetFor(item)),
  }));

  const publicHref =
    editing && school ? `/campus-life/${school.slug}/${editing.slug}` : null;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl text-brand-ink">
          {scope.schoolName ? `${scope.schoolName}校園福利` : "全站校園福利管理"}
        </h1>
        <p className="mt-2 text-sm text-brand-muted">
          {scope.universityId
            ? `你是${scope.schoolName || "本校"}的管理員。左邊選擇要修改的福利，或按「＋ 新增」。`
            : "選擇學校後，即可維護該校的校園福利。"}
        </p>
      </div>

      {scope.universityId ? null : (
        <form method="get" className="flex max-w-xl flex-wrap items-end gap-3">
          <label className="min-w-60 flex-1 text-sm">
            管理學校
            <select key={schoolId} name="school" defaultValue={schoolId} className={inputClass}>
              {universities.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.nameZh}
                </option>
              ))}
            </select>
          </label>
          <button type="submit" className="bg-brand-deep px-4 py-2 text-sm text-brand-cream hover:bg-brand-teal">
            切換
          </button>
        </form>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[20rem_minmax(0,1fr)]">
          <aside className="lg:sticky lg:top-4">
            <CampusDealList items={listItems} activeId={editing?.id ?? null} schoolId={superSchool} />
          </aside>

          <div className="min-w-0 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-brand-deep/15 pb-3">
              <h2 className="font-serif text-2xl text-brand-ink">
                {editing ? `編輯：${editing.nameZh}` : "新增學生優惠"}
              </h2>
              <div className="flex items-center gap-4 text-sm">
                {publicHref ? (
                  <Link
                    href={publicHref}
                    target="_blank"
                    className="text-brand-teal underline underline-offset-4"
                  >
                    查看學生端頁面 ↗
                  </Link>
                ) : null}
                {editing ? (
                  <Link
                    href={superSchool ? `/super-admin/campus-explore?school=${superSchool}` : "/admin/campus-explore"}
                    className="text-brand-teal"
                  >
                    改為新增
                  </Link>
                ) : null}
                {editing ? (
                  <DeleteRecordButton
                    action={deleteCampusBenefit}
                    id={editing.id}
                    confirmText={`確定刪除「${editing.nameZh}」？刪除後無法復原。`}
                  />
                ) : null}
              </div>
            </div>

            <AdminForm
              key={editing?.id ?? `new-${schoolId}`}
              action={upsertCampusExploreItem}
              submitLabel={editing ? "儲存修改" : "儲存校園優惠"}
              sticky
              actionsSlot={
                <label className="flex items-center gap-2 text-sm">
                  <span className="font-medium text-brand-ink">發布狀態</span>
                  <select
                    name="status"
                    defaultValue={editing?.status ?? "draft"}
                    className="border border-brand-deep/20 bg-white px-3 py-2 text-sm outline-none focus:border-brand-deep"
                  >
                    <option value="draft">草稿（不公開）</option>
                    <option value="published">已發布</option>
                    <option value="archived">封存</option>
                  </select>
                </label>
              }
            >
              <input type="hidden" name="id" value={editing?.id ?? ""} />

              <FormSection
                step={1}
                title="基本資料"
                description="這是哪一所學校的什麼優惠。"
              >
                <Field label="適用學校" required>
                  <select
                    required
                    defaultValue={schoolId}
                    disabled
                    className={`${inputClass} disabled:opacity-70`}
                  >
                    <option value="">請選擇</option>
                    {universities.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.nameZh}
                        {u.exploreOpen ? "" : "（尚未開放）"}
                      </option>
                    ))}
                  </select>
                  <input type="hidden" name="university_id" value={schoolId} />
                </Field>
                <Field label="分類" required>
                  <select
                    name="category_id"
                    required
                    defaultValue={editing?.categoryId ?? ""}
                    className={inputClass}
                  >
                    <option value="">請選擇</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nameZh}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="優惠標題" required wide>
                  <input
                    name="name_zh"
                    required
                    defaultValue={editing?.nameZh ?? ""}
                    placeholder="例如：圖書館自習座位預約"
                    className={inputClass}
                  />
                </Field>
                <PhotoField
                  className="md:col-span-2"
                  label="封面照片"
                  current={editing && isUploadedPhoto(editing.coverImageUrl) ? editing.coverImageUrl : ""}
                  fallback={
                    editing
                      ? resolveDealCover({
                          slug: editing.slug,
                          categorySlug: editing.categorySlug,
                          coverImageUrl: isUploadedPhoto(editing.coverImageUrl) ? "" : editing.coverImageUrl,
                          nameZh: editing.nameZh,
                          summaryZh: editing.summaryZh,
                        })
                      : ""
                  }
                  hint="上傳後會取代預設封面。支援 JPG、PNG、WebP。"
                />
                <Field label="店家／品牌名稱" hint="校內單位或合作店家名稱，可不填。">
                  <input
                    name="brand_name_zh"
                    defaultValue={editing?.brandNameZh ?? ""}
                    className={inputClass}
                  />
                </Field>
                <Field label="生活圈區域" hint="用於學生端的區域篩選，可不填。">
                  <select
                    name="area_id"
                    defaultValue={editing?.areaId ?? ""}
                    className={inputClass}
                  >
                    <option value="">未指定</option>
                    {areas.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.nameZh}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field
                  label="網址代稱（slug）"
                  required
                  hint="英數與連字號，會成為頁面網址，例如 library-seat。建立後請勿任意更改。"
                >
                  <input
                    name="slug"
                    required
                    defaultValue={editing?.slug ?? ""}
                    className={inputClass}
                  />
                </Field>
                <Field label="優惠類型">
                  <select
                    name="deal_kind"
                    defaultValue={editing?.dealKind ?? "public_info"}
                    className={inputClass}
                  >
                    <option value="public_info">公開優惠資訊</option>
                    <option value="partner">平台合作優惠</option>
                  </select>
                </Field>
              </FormSection>

              <FormSection
                step={2}
                title="優惠內容"
                description="學生在頁面上會看到的文字。"
              >
                <Field
                  label="折扣／學生價標示"
                  publishRequired
                  hint="顯示在卡片上的重點，例如 免費、9 折、學生價 NT$90。"
                >
                  <input
                    name="discount_label"
                    defaultValue={editing?.discountLabel ?? ""}
                    placeholder="免費"
                    className={inputClass}
                  />
                </Field>
                <Field label="優惠期限" hint="例如 即日起至 2026/12/31，或依官方公告。">
                  <input
                    name="period_note_zh"
                    defaultValue={editing?.periodNoteZh ?? ""}
                    className={inputClass}
                  />
                </Field>
                <Field label="一句話摘要" wide>
                  <textarea
                    name="summary_zh"
                    rows={2}
                    defaultValue={editing?.summaryZh ?? ""}
                    className={inputClass}
                  />
                </Field>
                <Field label="詳細說明" wide>
                  <textarea
                    name="description_zh"
                    rows={5}
                    defaultValue={editing?.descriptionZh ?? ""}
                    className={inputClass}
                  />
                </Field>
                <Field label="適用條件" hint="誰可以使用，例如「在學學生」。">
                  <textarea
                    name="eligibility_zh"
                    rows={3}
                    defaultValue={editing?.eligibilityZh ?? ""}
                    className={inputClass}
                  />
                </Field>
                <Field label="使用方式" hint="怎麼取得或兌換。">
                  <textarea
                    name="how_to_use_zh"
                    rows={3}
                    defaultValue={editing?.howToUseZh ?? ""}
                    className={inputClass}
                  />
                </Field>
                <Field label="英文摘要" wide>
                  <textarea name="summary_en" rows={2} defaultValue={editing?.summaryEn ?? ""} className={inputClass} />
                </Field>
                <Field label="英文說明" wide>
                  <textarea name="description_en" rows={4} defaultValue={editing?.descriptionEn ?? ""} className={inputClass} />
                </Field>
                <Field label="英文折扣標示">
                  <input name="discount_label_en" defaultValue={editing?.discountLabelEn ?? ""} className={inputClass} />
                </Field>
                <Field label="英文適用條件">
                  <textarea name="eligibility_en" rows={3} defaultValue={editing?.eligibilityEn ?? ""} className={inputClass} />
                </Field>
                <Field label="英文使用方式">
                  <textarea name="how_to_use_en" rows={3} defaultValue={editing?.howToUseEn ?? ""} className={inputClass} />
                </Field>
                <Field label="價格補充說明" wide>
                  <input
                    name="price_range"
                    defaultValue={editing?.priceRange ?? ""}
                    placeholder="可與折扣標示相同，或補充細節"
                    className={inputClass}
                  />
                </Field>
              </FormSection>

              <FormSection
                step={3}
                title="地點與地圖"
                description="有實體地點才需要。線上服務或全校性優惠可以整段留空。"
              >
                <AddressAutocomplete
                  key={`addr-${editing?.id ?? "new"}`}
                  provider={placesEnabled ? "google" : "osm"}
                  defaultAddress={editing?.address ?? ""}
                  defaultLat={editing?.lat ?? ""}
                  defaultLng={editing?.lng ?? ""}
                  defaultShowMap={editing?.showMap ?? false}
                />
                {!placesEnabled ? (
                  <p className="text-xs text-brand-muted md:col-span-2">
                    尚未設定 GOOGLE_MAPS_API_KEY，目前使用 OpenStreetMap 搜尋；設定金鑰後會自動改用 Google Places。
                  </p>
                ) : null}
                <Field label="營業／開放時間" wide>
                  <input
                    name="open_hours"
                    defaultValue={editing?.openHours ?? ""}
                    className={inputClass}
                  />
                </Field>
              </FormSection>

              <FormSection
                step={4}
                title="來源與查證"
                description="確保資訊可信。發布前需要填寫來源與查證日期。"
              >
                <Field label="官方來源網址" publishRequired>
                  <input
                    name="source_url"
                    type="url"
                    defaultValue={editing?.sourceUrl ?? ""}
                    placeholder="https://"
                    className={inputClass}
                  />
                </Field>
                <Field label="資訊查證日期" publishRequired>
                  <input
                    name="verified_at"
                    type="date"
                    defaultValue={editing?.verifiedAt?.slice(0, 10) ?? ""}
                    className={inputClass}
                  />
                </Field>
              </FormSection>

              <FormSection
                step={5}
                title="圖片來源與搜尋（選填）"
                description="讓頁面更好看、更容易被搜到。"
              >
                <Field label="圖片授權來源" wide>
                  <input
                    name="image_credit"
                    defaultValue={editing?.imageCredit ?? ""}
                    className={inputClass}
                  />
                </Field>
                <Field label="英文名稱">
                  <input
                    name="name_en"
                    defaultValue={editing?.nameEn ?? ""}
                    className={inputClass}
                  />
                </Field>
                <Field label="搜尋關鍵字" hint="用空白分隔，學生搜尋時會比對。">
                  <input
                    name="search_text"
                    defaultValue={editing?.searchText ?? ""}
                    className={inputClass}
                  />
                </Field>
              </FormSection>
            </AdminForm>
          </div>
        </div>
    </div>
  );
}
