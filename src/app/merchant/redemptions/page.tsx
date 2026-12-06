export default function MerchantRedemptionsPage() {
  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">核銷歷史紀錄</h1>
      <ul className="mt-8 space-y-4 text-sm">
        {[
          ["CD-USED01", "週末城際共乘", "2026-03-14 18:22"],
          ["CD-USED02", "手沖拿鐵第二杯半價", "2026-03-13 13:05"],
        ].map(([code, title, time]) => (
          <li key={code} className="border-t border-brand-deep/15 pt-4">
            <p className="font-serif text-lg text-brand-deep">{title}</p>
            <p className="mt-1 text-brand-deep/60">
              {code} · {time}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
