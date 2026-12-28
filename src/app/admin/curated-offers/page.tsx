import Link from "next/link";
import { deleteCuratedOffer, upsertCuratedOffer } from "@/app/admin/actions";
import { DeleteRecordButton } from "@/components/admin/DeleteRecordButton";
import { AdminForm } from "@/components/admin/AdminForm";
import {
  CuratedOfferList,
  type CuratedOfferListItem,
} from "@/components/admin/CuratedOfferList";
import { Field, FormSection, inputClass } from "@/components/admin/FormParts";
import { TitleSlugFields } from "@/components/admin/TitleSlugFields";
import { PhotoField } from "@/components/ui/PhotoField";
import { requireSuperAdminPage } from "@/lib/admin-scope";
import { loadPhoto } from "@/lib/content-photos";
import { createClient } from "@/lib/supabase/server";

function relationName(
  value: { name_zh?: string } | { name_zh?: string }[] | null | undefined,
) {
  if (Array.isArray(value)) return value[0]?.name_zh ?? "";
  return value?.name_zh ?? "";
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
  const { edit } = await searchParams;
  const supabase = await createClient();
  const [{ data: brands }, { data: categories }, { data: offers }, editingResult] =
    await Promise.all([
      supabase.from("brands").select("id, name_zh").eq("kind", "public_info").order("name_zh"),
      supabase.from("categories").select("id, name_zh").order("sort_order"),
      supabase
        .from("offers")
        .select(
          "id, title, slug, status, discount_label, last_verified_at, external_click_count, is_featured, provider_name, brands(name_zh), categories(name_zh)",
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

  const listItems: CuratedOfferListItem[] = (offers ?? []).map((offer) => ({
    id: offer.id,
    title: offer.title,
    status: offer.status,
    brandName:
      relationName(offer.brands as { name_zh?: string } | { name_zh?: string }[] | null) || offer.provider_name || "",
    categoryName: relationName(
      offer.categories as { name_zh?: string } | { name_zh?: string }[] | null,
    ),
    discountLabel: offer.discount_label ?? "",
    verifiedAt: offer.last_verified_at?.slice(0, 10) ?? "",
    featured: Boolean(offer.is_featured),
    clicks: offer.external_click_count ?? 0,
  }));

  const publicHref =
    editing?.status === "published" && editing.slug ? `/offers/${editing.slug}` : null;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl text-brand-ink">官方優惠管理</h1>
        <p className="mt-2 text-sm text-brand-muted">
          左邊選擇要修改的官方優惠，或按「＋ 新增」。這些是公開資訊整理，不會產生平台優惠券或核銷。
        </p>
      </div>

      {!brands?.length ? (
        <p className="border border-brand-deep/15 bg-brand-butter/40 px-4 py-3 text-sm text-brand-ink">
          還沒有公開資訊品牌。請先到{" "}
          <Link href="/super-admin/brands" className="text-brand-teal underline underline-offset-4">
            品牌管理
          </Link>{" "}
          新增品牌，才能建立官方優惠。
        </p>
      ) : null}

      <div className="grid items-start gap-6 lg:grid-cols-[20rem_minmax(0,1fr)]">
        <aside className="lg:sticky lg:top-4">
          <CuratedOfferList items={listItems} activeId={editing?.id ?? null} />
        </aside>

        <div className="min-w-0 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-brand-deep/15 pb-3">
            <h2 className="font-serif text-2xl text-brand-ink">
              {editing ? `編輯：${editing.title}` : "新增官方優惠"}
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
              ) : editing?.slug ? (
                <span className="text-brand-muted">草稿尚未公開</span>
              ) : null}
              {editing ? (
                <Link href="/super-admin/curated-offers" className="text-brand-teal">
                  改為新增
                </Link>
              ) : null}
              {editing ? (
                <DeleteRecordButton
                  action={deleteCuratedOffer}
                  id={editing.id}
                  confirmText={`確定刪除「${editing.title}」？刪除後無法復原。`}
                />
              ) : null}
            </div>
          </div>

          <AdminForm
            key={editing?.id ?? "new"}
            action={upsertCuratedOffer}
            submitLabel={editing ? "儲存修改" : "儲存官方優惠"}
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
              description="這是哪一個品牌的什麼優惠。"
            >
              <TitleSlugFields
                titleDefault={editing?.title ?? ""}
                slugDefault={editing?.slug ?? ""}
                autoSlug={!editing}
              />
              <PhotoField
                className="md:col-span-2"
                current={photoUrl}
                label="優惠照片"
                hint="會顯示在優惠卡片與詳細頁。支援 JPG、PNG、WebP。"
              />
              {studentOffer ? (
                <Field label="提供單位" hint="學生投稿的優惠可以只填提供單位。">
                  <input name="provider_name" defaultValue={editing?.provider_name ?? ""} className={inputClass} />
                </Field>
              ) : null}
              <Field label="品牌" required={!studentOffer}>
                <select
                  name="brand_id"
                  required={!studentOffer}
                  defaultValue={editing?.brand_id ?? ""}
                  className={inputClass}
                >
                  <option value="">請選擇</option>
                  {(brands ?? []).map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name_zh}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="分類" hint="用於學生端篩選，可不填。">
                <select
                  name="category_id"
                  defaultValue={editing?.category_id ?? ""}
                  className={inputClass}
                >
                  <option value="">未指定</option>
                  {(categories ?? []).map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name_zh}
                    </option>
                  ))}
                </select>
              </Field>
              <Field
                label="折扣／學生價標示"
                publishRequired
                hint="顯示在卡片上的重點，例如 學生價 NT$90、教育優惠。"
              >
                <input
                  name="discount_label"
                  defaultValue={editing?.discount_label ?? ""}
                  placeholder="學生價 NT$90"
                  className={inputClass}
                />
              </Field>
              <label className="flex items-center gap-2 self-end pb-2 text-sm text-brand-ink">
                <input
                  name="is_featured"
                  type="checkbox"
                  defaultChecked={Boolean(editing?.is_featured)}
                />
                置頂／精選編排
              </label>
            </FormSection>

            <FormSection
              step={2}
              title="優惠內容"
              description="學生在頁面上會看到的文字。"
            >
              <Field label="一句話摘要" wide>
                <input
                  name="subtitle"
                  defaultValue={editing?.subtitle ?? ""}
                  className={inputClass}
                />
              </Field>
              <Field label="詳細說明" wide>
                <textarea
                  name="description"
                  rows={5}
                  defaultValue={editing?.description ?? ""}
                  className={inputClass}
                />
              </Field>
              <Field label="適用資格" hint="誰可以使用，例如「大專院校在學學生」。">
                <textarea
                  name="eligibility"
                  rows={3}
                  defaultValue={editing?.eligibility ?? ""}
                  className={inputClass}
                />
              </Field>
              <Field label="使用方式說明" hint="怎麼申請或取得優惠。">
                <textarea
                  name="how_to_use"
                  rows={3}
                  defaultValue={editing?.how_to_use ?? ""}
                  className={inputClass}
                />
              </Field>
              <Field label="英文標題" wide>
                <input name="title_en" defaultValue={editing?.title_en ?? ""} className={inputClass} />
              </Field>
              <Field label="英文摘要" wide>
                <input name="subtitle_en" defaultValue={editing?.subtitle_en ?? ""} className={inputClass} />
              </Field>
              <Field label="英文說明" wide>
                <textarea name="description_en" rows={4} defaultValue={editing?.description_en ?? ""} className={inputClass} />
              </Field>
              <Field label="英文折扣標示">
                <input name="discount_label_en" defaultValue={editing?.discount_label_en ?? ""} className={inputClass} />
              </Field>
              <Field label="英文適用資格">
                <textarea name="eligibility_en" rows={3} defaultValue={editing?.eligibility_en ?? ""} className={inputClass} />
              </Field>
              <Field label="英文使用方式">
                <textarea name="how_to_use_en" rows={3} defaultValue={editing?.how_to_use_en ?? ""} className={inputClass} />
              </Field>
              <Field label="適用地區">
                <input
                  name="region_note"
                  defaultValue={editing?.region_note ?? "台灣"}
                  className={inputClass}
                />
              </Field>
              <Field label="注意事項" hint="一行一則。">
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
              title="使用方式與期限"
              description="學生要怎麼使用，以及優惠從哪天開始、何時結束。"
            >
              <Field label="使用方式">
                <select
                  name="redemption_type"
                  defaultValue={editing?.redemption_type ?? "external_link"}
                  className={inputClass}
                >
                  <option value="external_link">前往官方網站</option>
                  <option value="howto">查看使用方式</option>
                  <option value="show_student_id">出示學生證</option>
                  <option value="official_code">官方優惠碼</option>
                </select>
              </Field>
              <Field
                label="官方優惠碼"
                hint="選擇「官方優惠碼」時再填。這不是平台核銷碼。"
              >
                <input
                  name="official_promo_code"
                  defaultValue={editing?.official_promo_code ?? ""}
                  className={inputClass}
                />
              </Field>
              <Field label="開始日" hint="空白則以儲存當天為開始日。">
                <input
                  type="date"
                  name="starts_at"
                  defaultValue={editing?.starts_at?.slice(0, 10) ?? ""}
                  className={inputClass}
                />
              </Field>
              <Field label="截止日" hint="空白代表期限依官方公告。">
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
              title="來源與查證"
              description="確保資訊可信。發布前需要填寫來源與查證日期。"
            >
              <Field label="官方來源網址" publishRequired={!studentOffer}>
                <input
                  name="source_url"
                  type="url"
                  defaultValue={editing?.source_url ?? ""}
                  placeholder="https://"
                  className={inputClass}
                />
              </Field>
              <Field label="最後查證日" publishRequired>
                <input
                  type="date"
                  name="last_verified_at"
                  defaultValue={editing?.last_verified_at?.slice(0, 10) ?? today}
                  className={inputClass}
                />
              </Field>
              <Field label="查證備註" wide hint="會寫入查證紀錄，學生端不會顯示。">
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
