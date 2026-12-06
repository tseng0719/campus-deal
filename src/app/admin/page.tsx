import { StatBlock } from "@/components/layout/PortalNav";

export default function AdminDashboardPage() {
  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">平台 Dashboard</h1>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatBlock label="學生會員" value="1,284" />
        <StatBlock label="待審驗證" value="17" />
        <StatBlock label="待審商家" value="5" />
        <StatBlock label="待審優惠" value="9" />
      </div>
    </div>
  );
}
