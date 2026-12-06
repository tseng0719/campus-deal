import Link from "next/link";
import { StatBlock } from "@/components/layout/PortalNav";

export default function StudentHomePage() {
  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">嗨，歡迎回來</h1>
      <p className="mt-2 text-sm text-brand-deep/65">
        學生驗證狀態：
        <span className="ml-2 bg-brand-butter/60 px-2 py-0.5 text-brand-deep">
          待審核（範例）
        </span>
      </p>
      <div className="mt-8 grid gap-6 sm:grid-cols-3">
        <StatBlock label="可使用優惠券" value="3" hint="尚未核銷" />
        <StatBlock label="本月已省" value="$240" hint="依核銷紀錄估算" />
        <StatBlock label="收藏中" value="5" />
      </div>
      <div className="mt-10 space-y-3 text-sm">
        <Link href="/student/verification" className="block text-brand-teal">
          前往完成／查看學生身分驗證 →
        </Link>
        <Link href="/student/coupons" className="block text-brand-teal">
          查看我的優惠券 →
        </Link>
        <Link href="/offers" className="block text-brand-teal">
          繼續探索優惠 →
        </Link>
      </div>
    </div>
  );
}
