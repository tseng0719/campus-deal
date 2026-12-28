import Link from "next/link";
import { deleteCuratedOffer, upsertCuratedOffer } from "@/app/admin/actions";
import { DeleteRecordButton } from "@/components/admin/DeleteRecordButton";
import { AdminForm } from "@/components/admin/AdminForm";
import {
  CuratedOfferList,
  type CuratedOfferListItem,
} from "@/components/admin/CuratedOfferList";
import { Field, FormSection } from "@/components/admin/FormParts";

const inputClass =
  "mt-1.5 w-full border border-brand-deep/20 bg-white px-3 py-2.5 text-base text-brand-ink outline-none transition-colors placeholder:text-brand-deep/35 focus:border-brand-deep";
import { TitleSlugFields } from "@/components/admin/TitleSlugFields";
import { PhotoField } from "@/components/ui/PhotoField";
import { requireSuperAdminPage } from "@/lib/admin-scope";
import { loadPhoto } from "@/lib/content-photos";
import { getRequestLocale, tx } from "@/lib/i18n/server";
import { presentText } from "@/lib/i18n/to-english";
import { createClient } from "@/lib/supabase/server";

function relationName(
  value: { name_zh?: string; name_en?: string | null } | { name_zh?: string; name_en?: string | null }[] | null | undefined,
) {
  if (Array.isArray(value)) return value[0] ?? { name_zh: "", name_en: "" };
  return value ?? { name_zh: "", name_en: "" };
}

function todayTaipei() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Taipei" });
}

export default async function AdminCuratedOffersPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>;
}) {
  await requireSuperAdminPage("/admin/curated-offers");
  const locale = await getRequestLocale();
  const { edit } = await searchParams;
  const supabase = await createClient();
  const [{ data: brands }, { data: categories }, { data: offers }, editingResult] =
    await Promise.all([
      supabase.from("brands").select("id, name_zh, name_en").eq("kind", "public_info").order("name_zh"),
      supabase.from("categories").select("id, name_zh, name_en").order("sort_order"),
      supabase
        .from("offers")
        .select(
          "id, title, title_en, slug, status, discount_label, discount_label_en, last_verified_at, external_click_count, is_featured, provider_name, brands(name_zh, name_en), categories(name_zh, name_en)",
        )
        .eq("source_type", "admin_curated")
        .order("updated_at", { ascending: false }),
      edit
        ? supabase
            .from("offers")
            .select(
              "id, title, title_en, slug, subtitle, subtitle_en, description, description_en, discount_label, discount_label_en, brand_id, category_id, source_url, redemption_type, eligibility, eligibility_en, how_to_use, how_to_use_en, region_note, official_promo_code, starts_at, ends_at, last_verified_at, status, is_featured, terms, provider_name, contribution_origin",
            )
            .eq("id", edit)
            .eq("source_type", "admin_curated")
            .maybeSingle()
        : Promise.resolve({ data: null, error: null }),
    ]);
  // English columns exist only after 20261228040000; fall back so the editor still opens.
  let editing = editingResult.data as {
    id: string;
    title: string;
    title_en?: string | null;
    slug: string;
    subtitle: string | null;
    subtitle_en?: string | null;
    description: string | null;
    description_en?: string | null;
    discount_label: string | null;
    discount_label_en?: string | null;
    brand_id: string | null;
    category_id: string | null;
    source_url: string | null;
    redemption_type: string | null;
    eligibility: string | null;
    eligibility_en?: string | null;
    how_to_use: string | null;
    how_to_use_en?: string | null;
    region_note: string | null;
    official_promo_code: string | null;
    starts_at: string | null;
    ends_at: string | null;
    last_verified_at: string | null;
    status: string;
    is_featured: boolean | null;
    terms: string[] | null;
    provider_name: string | null;
    contribution_origin: string | null;
  } | null;
  if (edit && editingResult.error) {
    const fallback = await supabase
      .from("offers")
      .select(
        "id, title, slug, subtitle, description, discount_label, brand_id, category_id, source_url, redemption_type, eligibility, how_to_use, region_note, official_promo_code, starts_at, ends_at, last_verified_at, status, is_featured, terms, provider_name, contribution_origin",
      )
      .eq("id", edit)
      .eq("source_type", "admin_curated")
      .maybeSingle();
    editing = fallback.data;
  }
  const today = todayTaipei();
  const photoUrl = await loadPhoto("offer", editing?.id);
  const studentOffer = editing?.contribution_origin === "student";

  const listItems: CuratedOfferListItem[] = (offers ?? []).map((offer) => {
    const brand = relationName(offer.brands as { name_zh?: string; name_en?: string | null } | { name_zh?: string; name_en?: string | null }[] | null);
    const category = relationName(offer.categories as { name_zh?: string; name_en?: string | null } | { name_zh?: string; name_en?: string | null }[] | null);
    return {
      id: offer.id,
      slug: offer.slug,
      title: offer.title,
      titleEn: offer.title_en ?? "",
      status: offer.status,
      brandName: brand.name_zh || offer.provider_name || "",
      brandNameEn: brand.name_en || "",
      categoryName: category.name_zh ?? "",
      categoryNameEn: category.name_en ?? "",
      discountLabel: offer.discount_label ?? "",
      discountLabelEn: offer.discount_label_en ?? "",
      verifiedAt: offer.last_verified_at?.slice(0, 10) ?? "",
      featured: Boolean(offer.is_featured),
      clicks: offer.external_click_count ?? 0,
    };
  });

  const publicHref =
    editing?.status === "published" && editing.slug ? `/offers/${editing.slug}` : null;
  const editingTitle = presentText(locale, editing?.title, editing?.title_en);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl text-brand-ink">{tx(locale, "官方優惠管理", "Official offers")}</h1>
        <p className="mt-2 text-sm text-brand-muted">
          {tx(
            locale,
            "左邊選擇要修改的官方優惠，或按「＋ 新增」。這些是公開資訊整理，不會產生平台優惠券或核銷。",
            "Pick an official offer on the left to edit, or click “+ New”. These are public-info listings and do not create platform coupons or redemptions.",
          )}
        </p>
      </div>

      {!brands?.length ? (
        <p className="border border-brand-deep/15 bg-brand-butter/40 px-4 py-3 text-sm text-brand-ink">
          {tx(locale, "還沒有公開資訊品牌。請先到 ", "There are no public-info brands yet. Go to ")}
          <Link href="/super-admin/brands" className="text-brand-teal underline underline-offset-4">
            {tx(locale, "品牌管理", "Brands")}
          </Link>{" "}
          {tx(locale, "新增品牌，才能建立官方優惠。", "and add a brand before creating official offers.")}
        </p>
      ) : null}

      <div className="grid items-start gap-6 lg:grid-cols-[20rem_minmax(0,1fr)]">
        <aside className="lg:sticky lg:top-4">
          <CuratedOfferList items={listItems} activeId={editing?.id ?? null} />
        </aside>

        <div className="min-w-0 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-brand-deep/15 pb-3">
            <h2 className="font-serif text-2xl text-brand-ink">
              {editing ? tx(locale, `編輯：${editingTitle}`, `Edit: ${editingTitle}`) : tx(locale, "新增官方優惠", "New official offer")}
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
              ) : editing?.slug ? (
                <span className="text-brand-muted">{tx(locale, "草稿尚未公開", "Draft is not public yet")}</span>
              ) : null}
              {editing ? (
                <Link href="/super-admin/curated-offers" className="text-brand-teal">
                  {tx(locale, "改為新增", "Switch to new")}
                </Link>
              ) : null}
              {editing ? (
                <DeleteRecordButton
                  action={deleteCuratedOffer}
                  id={editing.id}
                  confirmText={tx(locale, `確定刪除「${editing.title}」？刪除後無法復原。`, `Delete “${editingTitle}”? This cannot be undone.`)}
                />
              ) : null}
            </div>
          </div>

          <AdminForm
            key={editing?.id ?? "new"}
            action={upsertCuratedOffer}
            submitLabel={editing ? tx(locale, "儲存修改", "Save changes") : tx(locale, "儲存官方優惠", "Save official offer")}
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
              description={tx(locale, "這是哪一個品牌的什麼優惠。", "Which brand this offer belongs to, and what the offer is.")}
            >
              <TitleSlugFields
                titleDefault={editing?.title ?? ""}
                slugDefault={editing?.slug ?? ""}
                autoSlug={!editing}
              />
              <PhotoField
                className="md:col-span-2"
                current={photoUrl}
                label={tx(locale, "優惠照片", "Offer photo")}
                hint={tx(locale, "會顯示在優惠卡片與詳細頁。支援 JPG、PNG、WebP。", "Shown on the offer card and detail page. JPG, PNG, and WebP are supported.")}
              />
              {studentOffer ? (
                <Field label={tx(locale, "提供單位", "Provider")} hint={tx(locale, "學生投稿的優惠可以只填提供單位。", "Student submissions can list only the provider.")}>
                  <input name="provider_name" defaultValue={editing?.provider_name ?? ""} className={inputClass} />
                </Field>
              ) : null}
              <Field label={tx(locale, "品牌", "Brand")} required={!studentOffer}>
                <select
                  name="brand_id"
                  required={!studentOffer}
                  defaultValue={editing?.brand_id ?? ""}
                  className={inputClass}
                >
                  <option value="">{tx(locale, "請選擇", "Please select")}</option>
                  {(brands ?? []).map((b) => (
                    <option key={b.id} value={b.id}>
                      {presentText(locale, b.name_zh, b.name_en)}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label={tx(locale, "分類", "Category")} hint={tx(locale, "用於學生端篩選，可不填。", "Used for student filters. Optional.")}>
                <select
                  name="category_id"
                  defaultValue={editing?.category_id ?? ""}
                  className={inputClass}
                >
                  <option value="">{tx(locale, "未指定", "Not specified")}</option>
                  {(categories ?? []).map((c) => (
                    <option key={c.id} value={c.id}>
                      {presentText(locale, c.name_zh, c.name_en)}
                    </option>
                  ))}
                </select>
              </Field>
              <Field
                label={tx(locale, "折扣／學生價標示", "Discount / student price label")}
                publishRequired
                hint={tx(locale, "顯示在卡片上的重點，例如 學生價 NT$90、教育優惠。", "The highlight on the card, such as Student price NT$90 or Education offer.")}
              >
                <input
                  name="discount_label"
                  defaultValue={editing?.discount_label ?? ""}
                  placeholder={tx(locale, "學生價 NT$90", "Student price NT$90")}
                  className={inputClass}
                />
              </Field>
              <label className="flex items-center gap-2 self-end pb-2 text-sm text-brand-ink">
                <input
                  name="is_featured"
                  type="checkbox"
                  defaultChecked={Boolean(editing?.is_featured)}
                />
                {tx(locale, "置頂／精選編排", "Featured / pinned")}
              </label>
            </FormSection>

            <FormSection
              step={2}
              title={tx(locale, "優惠內容", "Offer details")}
              description={tx(locale, "學生在頁面上會看到的文字。", "The text students see on the page.")}
            >
              <Field label={tx(locale, "一句話摘要", "One-line summary")} wide>
                <input
                  name="subtitle"
                  defaultValue={editing?.subtitle ?? ""}
                  className={inputClass}
                />
              </Field>
              <Field label={tx(locale, "詳細說明", "Full description")} wide>
                <textarea
                  name="description"
                  rows={5}
                  defaultValue={editing?.description ?? ""}
                  className={inputClass}
                />
              </Field>
              <Field label={tx(locale, "適用資格", "Eligibility")} hint={tx(locale, "誰可以使用，例如「大專院校在學學生」。", "Who can use it, such as “Currently enrolled university students”.")}>
                <textarea
                  name="eligibility"
                  rows={3}
                  defaultValue={editing?.eligibility ?? ""}
                  className={inputClass}
                />
              </Field>
              <Field label={tx(locale, "使用方式說明", "How to use")} hint={tx(locale, "怎麼申請或取得優惠。", "How to apply for or receive the offer.")}>
                <textarea
                  name="how_to_use"
                  rows={3}
                  defaultValue={editing?.how_to_use ?? ""}
                  className={inputClass}
                />
              </Field>
              <Field label={tx(locale, "英文標題", "English title")} wide>
                <input name="title_en" defaultValue={editing?.title_en ?? ""} className={inputClass} />
              </Field>
              <Field label={tx(locale, "英文摘要", "English summary")} wide>
                <input name="subtitle_en" defaultValue={editing?.subtitle_en ?? ""} className={inputClass} />
              </Field>
              <Field label={tx(locale, "英文說明", "English description")} wide>
                <textarea name="description_en" rows={4} defaultValue={editing?.description_en ?? ""} className={inputClass} />
              </Field>
              <Field label={tx(locale, "英文折扣標示", "English discount label")}>
                <input name="discount_label_en" defaultValue={editing?.discount_label_en ?? ""} className={inputClass} />
              </Field>
              <Field label={tx(locale, "英文適用資格", "English eligibility")}>
                <textarea name="eligibility_en" rows={3} defaultValue={editing?.eligibility_en ?? ""} className={inputClass} />
              </Field>
              <Field label={tx(locale, "英文使用方式", "English how to use")}>
                <textarea name="how_to_use_en" rows={3} defaultValue={editing?.how_to_use_en ?? ""} className={inputClass} />
              </Field>
              <Field label={tx(locale, "適用地區", "Region")}>
                <input
                  name="region_note"
                  defaultValue={editing?.region_note ?? "台灣"}
                  className={inputClass}
                />
              </Field>
              <Field label={tx(locale, "注意事項", "Notes")} hint={tx(locale, "一行一則。", "One item per line.")}>
                <textarea
                  name="terms"
                  rows={3}
                  defaultValue={Array.isArray(editing?.terms) ? editing.terms.join("\n") : ""}
                  className={inputClass}
                />
              </Field>
            </FormSection>

            <FormSection
              step={3}
              title={tx(locale, "使用方式與期限", "Redemption and dates")}
              description={tx(locale, "學生要怎麼使用，以及優惠從哪天開始、何時結束。", "How students use the offer, and when it starts and ends.")}
            >
              <Field label={tx(locale, "使用方式", "Redemption type")}>
                <select
                  name="redemption_type"
                  defaultValue={editing?.redemption_type ?? "external_link"}
                  className={inputClass}
                >
                  <option value="external_link">{tx(locale, "前往官方網站", "Go to the official website")}</option>
                  <option value="howto">{tx(locale, "查看使用方式", "View how to use")}</option>
                  <option value="show_student_id">{tx(locale, "出示學生證", "Show student ID")}</option>
                  <option value="official_code">{tx(locale, "官方優惠碼", "Official promo code")}</option>
                </select>
              </Field>
              <Field
                label={tx(locale, "官方優惠碼", "Official promo code")}
                hint={tx(locale, "選擇「官方優惠碼」時再填。這不是平台核銷碼。", "Fill this in only when the type is Official promo code. This is not a platform redemption code.")}
              >
                <input
                  name="official_promo_code"
                  defaultValue={editing?.official_promo_code ?? ""}
                  className={inputClass}
                />
              </Field>
              <Field label={tx(locale, "開始日", "Start date")} hint={tx(locale, "空白則以儲存當天為開始日。", "If blank, the start date is the day you save.")}>
                <input
                  type="date"
                  name="starts_at"
                  defaultValue={editing?.starts_at?.slice(0, 10) ?? ""}
                  className={inputClass}
                />
              </Field>
              <Field label={tx(locale, "截止日", "End date")} hint={tx(locale, "空白代表期限依官方公告。", "If blank, the end date follows the official announcement.")}>
                <input
                  type="date"
                  name="ends_at"
                  defaultValue={editing?.ends_at?.slice(0, 10) ?? ""}
                  className={inputClass}
                />
              </Field>
            </FormSection>

            <FormSection
              step={4}
              title={tx(locale, "來源與查證", "Source and verification")}
              description={tx(locale, "確保資訊可信。發布前需要填寫來源與查證日期。", "Keep the information trustworthy. Publishing requires a source and verification date.")}
            >
              <Field label={tx(locale, "官方來源網址", "Official source URL")} publishRequired={!studentOffer}>
                <input
                  name="source_url"
                  type="url"
                  defaultValue={editing?.source_url ?? ""}
                  placeholder="https://"
                  className={inputClass}
                />
              </Field>
              <Field label={tx(locale, "最後查證日", "Last verified")} publishRequired>
                <input
                  type="date"
                  name="last_verified_at"
                  defaultValue={editing?.last_verified_at?.slice(0, 10) ?? today}
                  className={inputClass}
                />
              </Field>
              <Field label={tx(locale, "查證備註", "Verification note")} wide hint={tx(locale, "會寫入查證紀錄，學生端不會顯示。", "Saved in the verification log. Students do not see this.")}>
                <input
                  name="verify_note"
                  defaultValue="後台新增／更新查證"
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
