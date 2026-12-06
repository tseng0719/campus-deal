import Link from "next/link";
import { Button } from "@/components/ui/Button";

const rows = [
  { title: "平日手沖拿鐵第二杯半價", status: "已上架", claimed: 186 },
  { title: "季節甜點會員日 9 折", status: "審核中", claimed: 88 },
  { title: "讀書日套餐", status: "草稿", claimed: 0 },
];

export default function MerchantOffersPage() {
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-serif text-3xl text-brand-deep">優惠活動列表</h1>
        <Button href="/merchant/offers/new">新增優惠</Button>
      </div>
      <div className="mt-8 space-y-4">
        {rows.map((row) => (
          <div
            key={row.title}
            className="flex flex-col justify-between gap-2 border-t border-brand-deep/15 py-4 sm:flex-row sm:items-center"
          >
            <div>
              <p className="font-serif text-lg text-brand-deep">{row.title}</p>
              <p className="text-sm text-brand-deep/60">已領取 {row.claimed}</p>
            </div>
            <div className="flex items-center gap-4 text-sm">
              <span>{row.status}</span>
              <Link href="/merchant/offers/edit-demo" className="text-brand-teal">
                編輯
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
