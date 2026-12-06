import { Button } from "@/components/ui/Button";

export default function EditOfferDemoPage() {
  return (
    <div className="max-w-xl">
      <h1 className="font-serif text-3xl text-brand-deep">編輯優惠</h1>
      <p className="mt-2 text-sm text-brand-deep/60">範例頁：平日手沖拿鐵第二杯半價</p>
      <form className="mt-8 space-y-4">
        <label className="block text-sm">
          優惠標題
          <input
            defaultValue="平日手沖拿鐵第二杯半價"
            className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5"
          />
        </label>
        <label className="block text-sm">
          發放數量
          <input
            type="number"
            defaultValue={300}
            className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5"
          />
        </label>
        <Button type="submit">更新並送審</Button>
      </form>
    </div>
  );
}
