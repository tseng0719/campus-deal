import { Button } from "@/components/ui/Button";

export default function StudentProfilePage() {
  return (
    <div className="max-w-lg">
      <h1 className="font-serif text-3xl text-brand-deep">個人資料</h1>
      <form className="mt-8 space-y-4">
        <label className="block text-sm">
          顯示名稱
          <input
            defaultValue="小榆"
            className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5"
          />
        </label>
        <label className="block text-sm">
          電子郵件
          <input
            defaultValue="student@example.edu.tw"
            disabled
            className="mt-1.5 w-full border border-brand-deep/10 bg-[#F3EFE3] px-3 py-2.5 text-brand-deep/60"
          />
        </label>
        <label className="block text-sm">
          手機號碼
          <input className="mt-1.5 w-full border border-brand-deep/15 bg-brand-cream px-3 py-2.5" />
        </label>
        <Button type="submit">儲存變更</Button>
      </form>
    </div>
  );
}
