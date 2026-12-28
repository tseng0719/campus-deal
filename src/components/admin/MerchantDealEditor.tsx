import { updateMerchantDeal } from "@/app/admin/actions";
import { AdminForm } from "@/components/admin/AdminForm";
import { PhotoField } from "@/components/ui/PhotoField";
import { taipeiDate, type WorkflowOffer } from "@/lib/data/deal-workflow";

export function MerchantDealEditor({
  offer,
  categories,
}: {
  offer: WorkflowOffer;
  categories: { id: string; name_zh: string }[];
}) {
  return (
    <details className="mt-3 max-w-2xl text-sm">
      <summary className="cursor-pointer text-brand-teal">編輯內容與照片</summary>
      <div className="mt-4 border border-brand-deep/10 p-4">
        <AdminForm action={updateMerchantDeal} submitLabel="儲存修改">
          <input type="hidden" name="id" value={offer.id} />
          <PhotoField current={offer.photoUrl} label="商品／優惠照片" />
          <label className="block">
            優惠標題
            <input name="title" required maxLength={120} defaultValue={offer.title} className="field-input" />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              分類
              <select name="category_id" defaultValue={offer.categoryId} className="field-input">
                <option value="">未指定</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>{category.name_zh}</option>
                ))}
              </select>
            </label>
            <label className="block">
              折扣標示
              <input name="discount_label" required maxLength={60} defaultValue={offer.discountLabel} className="field-input" />
            </label>
            <label className="block">
              開始日
              <input type="date" name="starts_at" required defaultValue={taipeiDate(offer.startsAt)} className="field-input" />
            </label>
            <label className="block">
              結束日
              <input type="date" name="ends_at" required defaultValue={taipeiDate(offer.endsAt)} className="field-input" />
            </label>
          </div>
          <label className="block">
            活動說明
            <textarea name="description" rows={3} required maxLength={2000} defaultValue={offer.description} className="field-input" />
          </label>
          <label className="block">
            使用條件
            <textarea name="terms" rows={2} defaultValue={offer.terms.join("\n")} className="field-input" />
          </label>
        </AdminForm>
      </div>
    </details>
  );
}
