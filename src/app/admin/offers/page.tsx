import { Button } from "@/components/ui/Button";

export default function AdminOffersPage() {
  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">優惠審核與管理</h1>
      <div className="mt-8 space-y-4">
        {["讀書日套餐", "春季單品加碼"].map((title) => (
          <div
            key={title}
            className="flex flex-col justify-between gap-3 border-t border-brand-deep/15 py-4 sm:flex-row sm:items-center"
          >
            <p className="font-serif text-lg text-brand-deep">{title}</p>
            <div className="flex gap-2">
              <Button variant="secondary" className="px-3 py-1.5 text-xs">
                下架
              </Button>
              <Button className="px-3 py-1.5 text-xs">通過上架</Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
