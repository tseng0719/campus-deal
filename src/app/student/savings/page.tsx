import { StatBlock } from "@/components/layout/PortalNav";

export default function StudentSavingsPage() {
  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">省錢紀錄</h1>
      <div className="mt-8 grid gap-6 sm:grid-cols-3">
        <StatBlock label="累計節省" value="$1,280" />
        <StatBlock label="本月節省" value="$240" />
        <StatBlock label="核銷次數" value="11" />
      </div>
      <p className="mt-8 text-sm leading-7 text-brand-deep/65">
        金額依優惠標示折扣與核銷紀錄估算，第三階段串接資料庫後將改為即時統計。
      </p>
    </div>
  );
}
