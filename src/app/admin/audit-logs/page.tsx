export default function AdminAuditLogsPage() {
  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">系統管理紀錄</h1>
      <ul className="mt-8 space-y-3 text-sm text-brand-deep/75">
        <li className="border-t border-brand-deep/15 pt-3">
          2026-03-15 10:22 · 核准商家「日向選物店」
        </li>
        <li className="border-t border-brand-deep/15 pt-3">
          2026-03-15 09:48 · 通過學生驗證「小榆」
        </li>
        <li className="border-t border-brand-deep/15 pt-3">
          2026-03-14 21:05 · 上架優惠「春季單品學生 8 折」
        </li>
      </ul>
    </div>
  );
}
