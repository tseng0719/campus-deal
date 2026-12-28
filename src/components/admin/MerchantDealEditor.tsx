import { updateMerchantDeal } from "@/app/admin/actions";
import { AdminForm } from "@/components/admin/AdminForm";
import { PhotoField } from "@/components/ui/PhotoField";
import { taipeiDate, type WorkflowOffer } from "@/lib/data/deal-workflow";
import { getRequestLocale, tx } from "@/lib/i18n/server";
import { presentText } from "@/lib/i18n/to-english";

export async function MerchantDealEditor({
  offer,
  categories,
}: {
  offer: WorkflowOffer;
  categories: { id: string; name_zh: string }[];
}) {
  const locale = await getRequestLocale();
  return (
    <details className="mt-3 max-w-2xl text-sm">
      <summary className="cursor-pointer text-brand-teal">{tx(locale, "編輯內容與照片", "Edit content and photo")}</summary>
      <div className="mt-4 border border-brand-deep/10 p-4">
        <AdminForm action={updateMerchantDeal} submitLabel={tx(locale, "儲存修改", "Save changes")}>
          <input type="hidden" name="id" value={offer.id} />
          <PhotoField current={offer.photoUrl} label={tx(locale, "商品／優惠照片", "Product / offer photo")} />
          <label className="block">
            {tx(locale, "優惠標題", "Offer title")}
            <input name="title" required maxLength={120} defaultValue={offer.title} className="field-input" />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              {tx(locale, "分類", "Category")}
              <select name="category_id" defaultValue={offer.categoryId} className="field-input">
                <option value="">{tx(locale, "未指定", "Not specified")}</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>{presentText(locale, category.name_zh)}</option>
                ))}
              </select>
            </label>
            <label className="block">
              {tx(locale, "折扣標示", "Discount label")}
              <input name="discount_label" required maxLength={60} defaultValue={offer.discountLabel} className="field-input" />
            </label>
            <label className="block">
              {tx(locale, "開始日", "Start date")}
              <input type="date" name="starts_at" required defaultValue={taipeiDate(offer.startsAt)} className="field-input" />
            </label>
            <label className="block">
              {tx(locale, "結束日", "End date")}
              <input type="date" name="ends_at" required defaultValue={taipeiDate(offer.endsAt)} className="field-input" />
            </label>
          </div>
          <label className="block">
            {tx(locale, "活動說明", "Offer description")}
            <textarea name="description" rows={3} required maxLength={2000} defaultValue={offer.description} className="field-input" />
          </label>
          <label className="block">
            {tx(locale, "使用條件", "Terms")}
            <textarea name="terms" rows={2} defaultValue={offer.terms.join("\n")} className="field-input" />
          </label>
        </AdminForm>
      </div>
    </details>
  );
}
