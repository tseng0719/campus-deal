export default function StudentHistoryPage() {
  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">優惠使用紀錄</h1>
      <ul className="mt-8 space-y-4 text-sm">
        <li className="border-t border-brand-deep/15 pt-4">
          <p className="font-serif text-lg text-brand-deep">週末城際共乘折 $80</p>
          <p className="mt-1 text-brand-deep/60">2026-03-14 · 已核銷 · 節省 $80</p>
        </li>
        <li className="border-t border-brand-deep/15 pt-4">
          <p className="font-serif text-lg text-brand-deep">季節甜點會員日 9 折</p>
          <p className="mt-1 text-brand-deep/60">2026-03-10 · 已核銷 · 節省 $18</p>
        </li>
      </ul>
    </div>
  );
}
