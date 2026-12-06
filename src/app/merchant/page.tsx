import { StatBlock } from "@/components/layout/PortalNav";

export default function MerchantDashboardPage() {
  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">商家 Dashboard</h1>
      <p className="mt-2 text-sm text-brand-deep/65">
        審核狀態：
        <span className="ml-2 bg-brand-mint/70 px-2 py-0.5">已通過（範例）</span>
      </p>
      <div className="mt-8 grid gap-6 sm:grid-cols-3">
        <StatBlock label="進行中優惠" value="3" />
        <StatBlock label="本月領取數" value="128" />
        <StatBlock label="核銷率" value="62%" />
      </div>
    </div>
  );
}
