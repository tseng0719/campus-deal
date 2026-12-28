import Link from "next/link";
import { deleteCampusBenefit, upsertCampusExploreItem } from "@/app/admin/actions";
import { DeleteRecordButton } from "@/components/admin/DeleteRecordButton";
import { AddressAutocomplete } from "@/components/admin/AddressAutocomplete";
import { AdminForm } from "@/components/admin/AdminForm";
import {
  CampusDealList,
  type CampusDealListItem,
} from "@/components/admin/CampusDealList";
import { Field, FormSection } from "@/components/admin/FormParts";

const inputClass =
  "mt-1.5 w-full border border-brand-deep/20 bg-white px-3 py-2.5 text-base text-brand-ink outline-none transition-colors placeholder:text-brand-deep/35 focus:border-brand-deep";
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
import { getRequestLocale, tx } from "@/lib/i18n/server";
import { presentText } from "@/lib/i18n/to-english";

export default async function AdminCampusExplorePage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string; school?: string }>;
}) {
  const { edit, school: requestedSchool } = await searchParams;
  const scope = await requireAdminPage("/admin/campus-explore");
  const locale = await getRequestLocale();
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
  const schoolLabel = presentText(locale, scope.schoolName || school?.nameZh, school?.nameEn);

  const categoryEn = new Map(categories.map((category) => [category.id, category.nameEn]));
  const listItems: CampusDealListItem[] = visible.map((item) => ({
    id: item.id,
    slug: item.slug,
    nameZh: item.nameZh,
    nameEn: item.nameEn,
    status: item.status,
    categoryNameZh: item.categoryNameZh ?? "",
    categoryNameEn: categoryEn.get(item.categoryId) ?? "",
    verifiedAt: item.verifiedAt?.slice(0, 10) ?? "",
    hasMap: Boolean(mapTargetFor(item)),
  }));

  const publicHref =
    editing && school ? `/campus-life/${school.slug}/${editing.slug}` : null;
  const editingName = presentText(locale, editing?.nameZh, editing?.nameEn);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl text-brand-ink">
          {scope.schoolName
            ? tx(locale, `${scope.schoolName}校園福利`, `${schoolLabel} campus benefits`)
            : tx(locale, "全站校園福利管理", "Campus benefits")}
        </h1>
        <p className="mt-2 text-sm text-brand-muted">
          {scope.universityId
            ? tx(
                locale,
                `你是${scope.schoolName || "本校"}的管理員。左邊選擇要修改的福利，或按「＋ 新增」。`,
                `You are the admin for ${schoolLabel || "this school"}. Pick a benefit on the left to edit, or click “+ New”.`,
              )
            : tx(locale, "選擇學校後，即可維護該校的校園福利。", "Choose a school to maintain its campus benefits.")}
        </p>
      </div>

      {scope.universityId ? null : (
        <form method="get" className="flex max-w-xl flex-wrap items-end gap-3">
          <label className="min-w-60 flex-1 text-sm">
            {tx(locale, "管理學校", "Manage school")}
            <select key={schoolId} name="school" defaultValue={schoolId} className={inputClass}>
              {universities.map((u) => (
                <option key={u.id} value={u.id}>
                  {presentText(locale, u.nameZh, u.nameEn)}
                </option>
              ))}
            </select>
          </label>
          <button type="submit" className="bg-brand-deep px-4 py-2 text-sm text-brand-cream hover:bg-brand-teal">
            {tx(locale, "切換", "Switch")}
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
                {editing ? tx(locale, `編輯：${editingName}`, `Edit: ${editingName}`) : tx(locale, "新增學生優惠", "New campus benefit")}
              </h2>
              <div className="flex items-center gap-4 text-sm">
                {publicHref ? (
                  <Link
                    href={publicHref}
                    target="_blank"
                    className="text-brand-teal underline underline-offset-4"
                  >
                    {tx(locale, "查看學生端頁面 ↗", "View student page ↗")}
                  </Link>
                ) : null}
                {editing ? (
                  <Link
                    href={superSchool ? `/super-admin/campus-explore?school=${superSchool}` : "/admin/campus-explore"}
                    className="text-brand-teal"
                  >
                    {tx(locale, "改為新增", "Switch to new")}
                  </Link>
                ) : null}
                {editing ? (
                  <DeleteRecordButton
                    action={deleteCampusBenefit}
                    id={editing.id}
                    confirmText={tx(locale, `確定刪除「${editing.nameZh}」？刪除後無法復原。`, `Delete “${editingName}”? This cannot be undone.`)}
                  />
                ) : null}
              </div>
            </div>

            <AdminForm
              key={editing?.id ?? `new-${schoolId}`}
              action={upsertCampusExploreItem}
              submitLabel={editing ? tx(locale, "儲存修改", "Save changes") : tx(locale, "儲存校園優惠", "Save campus benefit")}
              sticky
              actionsSlot={
                <label className="flex items-center gap-2 text-sm">
                  <span className="font-medium text-brand-ink">{tx(locale, "發布狀態", "Publish status")}</span>
                  <select
                    name="status"
                    defaultValue={editing?.status ?? "draft"}
                    className="border border-brand-deep/20 bg-white px-3 py-2 text-sm outline-none focus:border-brand-deep"
                  >
                    <option value="draft">{tx(locale, "草稿（不公開）", "Draft (not public)")}</option>
                    <option value="published">{tx(locale, "已發布", "Published")}</option>
                    <option value="archived">{tx(locale, "封存", "Archived")}</option>
                  </select>
                </label>
              }
            >
              <input type="hidden" name="id" value={editing?.id ?? ""} />

              <FormSection
                step={1}
                title={tx(locale, "基本資料", "Basics")}
                description={tx(locale, "這是哪一所學校的什麼優惠。", "Which school this offer belongs to, and what the offer is.")}
              >
                <Field label={tx(locale, "適用學校", "School")} required>
                  <select
                    required
                    defaultValue={schoolId}
                    disabled
                    className={`${inputClass} disabled:opacity-70`}
                  >
                    <option value="">{tx(locale, "請選擇", "Please select")}</option>
                    {universities.map((u) => (
                      <option key={u.id} value={u.id}>
                        {presentText(locale, u.nameZh, u.nameEn)}
                        {u.exploreOpen ? "" : tx(locale, "（尚未開放）", " (not open yet)")}
                      </option>
                    ))}
                  </select>
                  <input type="hidden" name="university_id" value={schoolId} />
                </Field>
                <Field label={tx(locale, "分類", "Category")} required>
                  <select
                    name="category_id"
                    required
                    defaultValue={editing?.categoryId ?? ""}
                    className={inputClass}
                  >
                    <option value="">{tx(locale, "請選擇", "Please select")}</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {presentText(locale, c.nameZh, c.nameEn)}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label={tx(locale, "優惠標題", "Offer title")} required wide>
                  <input
                    name="name_zh"
                    required
                    defaultValue={editing?.nameZh ?? ""}
                    placeholder={tx(locale, "例如：圖書館自習座位預約", "e.g. Library study seat booking")}
                    className={inputClass}
                  />
                </Field>
                <PhotoField
                  className="md:col-span-2"
                  label={tx(locale, "封面照片", "Cover photo")}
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
                  hint={tx(locale, "上傳後會取代預設封面。支援 JPG、PNG、WebP。", "Uploading replaces the default cover. JPG, PNG, and WebP are supported.")}
                />
                <Field label={tx(locale, "店家／品牌名稱", "Shop / brand name")} hint={tx(locale, "校內單位或合作店家名稱，可不填。", "Campus unit or partner shop name. Optional.")}>
                  <input
                    name="brand_name_zh"
                    defaultValue={editing?.brandNameZh ?? ""}
                    className={inputClass}
                  />
                </Field>
                <Field label={tx(locale, "生活圈區域", "Area")} hint={tx(locale, "用於學生端的區域篩選，可不填。", "Used for student area filters. Optional.")}>
                  <select
                    name="area_id"
                    defaultValue={editing?.areaId ?? ""}
                    className={inputClass}
                  >
                    <option value="">{tx(locale, "未指定", "Not specified")}</option>
                    {areas.map((a) => (
                      <option key={a.id} value={a.id}>
                        {presentText(locale, a.nameZh, a.nameEn)}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field
                  label={tx(locale, "網址代稱（slug）", "Slug")}
                  required
                  hint={tx(locale, "英數與連字號，會成為頁面網址，例如 library-seat。建立後請勿任意更改。", "Letters, numbers, and hyphens. This becomes the page URL, such as library-seat. Do not change it after creation.")}
                >
                  <input
                    name="slug"
                    required
                    defaultValue={editing?.slug ?? ""}
                    className={inputClass}
                  />
                </Field>
                <Field label={tx(locale, "優惠類型", "Offer type")}>
                  <select
                    name="deal_kind"
                    defaultValue={editing?.dealKind ?? "public_info"}
                    className={inputClass}
                  >
                    <option value="public_info">{tx(locale, "公開優惠資訊", "Public offer information")}</option>
                    <option value="partner">{tx(locale, "平台合作優惠", "Platform partner deal")}</option>
                  </select>
                </Field>
              </FormSection>

              <FormSection
                step={2}
                title={tx(locale, "優惠內容", "Offer details")}
                description={tx(locale, "學生在頁面上會看到的文字。", "The text students see on the page.")}
              >
                <Field
                  label={tx(locale, "折扣／學生價標示", "Discount / student price label")}
                  publishRequired
                  hint={tx(locale, "顯示在卡片上的重點，例如 免費、9 折、學生價 NT$90。", "The highlight on the card, such as Free, 10% off, or Student price NT$90.")}
                >
                  <input
                    name="discount_label"
                    defaultValue={editing?.discountLabel ?? ""}
                    placeholder={tx(locale, "免費", "Free")}
                    className={inputClass}
                  />
                </Field>
                <Field label={tx(locale, "優惠期限", "Offer period")} hint={tx(locale, "例如 即日起至 2026/12/31，或依官方公告。", "For example, from now until 2026/12/31, or per the official announcement.")}>
                  <input
                    name="period_note_zh"
                    defaultValue={editing?.periodNoteZh ?? ""}
                    className={inputClass}
                  />
                </Field>
                <Field label={tx(locale, "一句話摘要", "One-line summary")} wide>
                  <textarea
                    name="summary_zh"
                    rows={2}
                    defaultValue={editing?.summaryZh ?? ""}
                    className={inputClass}
                  />
                </Field>
                <Field label={tx(locale, "詳細說明", "Full description")} wide>
                  <textarea
                    name="description_zh"
                    rows={5}
                    defaultValue={editing?.descriptionZh ?? ""}
                    className={inputClass}
                  />
                </Field>
                <Field label={tx(locale, "適用條件", "Eligibility")} hint={tx(locale, "誰可以使用，例如「在學學生」。", "Who can use it, such as “Currently enrolled students”.")}>
                  <textarea
                    name="eligibility_zh"
                    rows={3}
                    defaultValue={editing?.eligibilityZh ?? ""}
                    className={inputClass}
                  />
                </Field>
                <Field label={tx(locale, "使用方式", "How to use")} hint={tx(locale, "怎麼取得或兌換。", "How to get or redeem it.")}>
                  <textarea
                    name="how_to_use_zh"
                    rows={3}
                    defaultValue={editing?.howToUseZh ?? ""}
                    className={inputClass}
                  />
                </Field>
                <Field label={tx(locale, "英文摘要", "English summary")} wide>
                  <textarea name="summary_en" rows={2} defaultValue={editing?.summaryEn ?? ""} className={inputClass} />
                </Field>
                <Field label={tx(locale, "英文說明", "English description")} wide>
                  <textarea name="description_en" rows={4} defaultValue={editing?.descriptionEn ?? ""} className={inputClass} />
                </Field>
                <Field label={tx(locale, "英文折扣標示", "English discount label")}>
                  <input name="discount_label_en" defaultValue={editing?.discountLabelEn ?? ""} className={inputClass} />
                </Field>
                <Field label={tx(locale, "英文適用條件", "English eligibility")}>
                  <textarea name="eligibility_en" rows={3} defaultValue={editing?.eligibilityEn ?? ""} className={inputClass} />
                </Field>
                <Field label={tx(locale, "英文使用方式", "English how to use")}>
                  <textarea name="how_to_use_en" rows={3} defaultValue={editing?.howToUseEn ?? ""} className={inputClass} />
                </Field>
                <Field label={tx(locale, "價格補充說明", "Price note")} wide>
                  <input
                    name="price_range"
                    defaultValue={editing?.priceRange ?? ""}
                    placeholder={tx(locale, "可與折扣標示相同，或補充細節", "Can match the discount label, or add extra detail")}
                    className={inputClass}
                  />
                </Field>
              </FormSection>

              <FormSection
                step={3}
                title={tx(locale, "地點與地圖", "Location and map")}
                description={tx(locale, "有實體地點才需要。線上服務或全校性優惠可以整段留空。", "Only needed for a physical location. Online or campus-wide offers can leave this blank.")}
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
                    {tx(
                      locale,
                      "尚未設定 GOOGLE_MAPS_API_KEY，目前使用 OpenStreetMap 搜尋；設定金鑰後會自動改用 Google Places。",
                      "GOOGLE_MAPS_API_KEY is not set, so search currently uses OpenStreetMap. After you add the key, it will switch to Google Places.",
                    )}
                  </p>
                ) : null}
                <Field label={tx(locale, "營業／開放時間", "Hours")} wide>
                  <input
                    name="open_hours"
                    defaultValue={editing?.openHours ?? ""}
                    className={inputClass}
                  />
                </Field>
              </FormSection>

              <FormSection
                step={4}
                title={tx(locale, "來源與查證", "Source and verification")}
                description={tx(locale, "確保資訊可信。發布前需要填寫來源與查證日期。", "Keep the information trustworthy. Publishing requires a source and verification date.")}
              >
                <Field label={tx(locale, "官方來源網址", "Official source URL")} publishRequired>
                  <input
                    name="source_url"
                    type="url"
                    defaultValue={editing?.sourceUrl ?? ""}
                    placeholder="https://"
                    className={inputClass}
                  />
                </Field>
                <Field label={tx(locale, "資訊查證日期", "Verification date")} publishRequired>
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
                title={tx(locale, "圖片來源與搜尋（選填）", "Image credit and search (optional)")}
                description={tx(locale, "讓頁面更好看、更容易被搜到。", "Make the page look better and easier to find.")}
              >
                <Field label={tx(locale, "圖片授權來源", "Image credit")} wide>
                  <input
                    name="image_credit"
                    defaultValue={editing?.imageCredit ?? ""}
                    className={inputClass}
                  />
                </Field>
                <Field label={tx(locale, "英文名稱", "English name")}>
                  <input
                    name="name_en"
                    defaultValue={editing?.nameEn ?? ""}
                    className={inputClass}
                  />
                </Field>
                <Field label={tx(locale, "搜尋關鍵字", "Search keywords")} hint={tx(locale, "用空白分隔，學生搜尋時會比對。", "Separate with spaces. Student search matches these keywords.")}>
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
