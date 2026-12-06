const sample = [
  { title: "平日手沖拿鐵第二杯半價", status: "可使用", code: "CD-8F2K9A", until: "2026-04-30" },
  { title: "學習軟體年訂閱 65 折", status: "可使用", code: "CD-1LQ7MP", until: "2026-06-30" },
  { title: "週末城際共乘折 $80", status: "已使用", code: "CD-USED01", until: "2026-03-25" },
];

export default function StudentCouponsPage() {
  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-deep">我的優惠券</h1>
      <div className="mt-8 space-y-4">
        {sample.map((item) => (
          <div
            key={item.code}
            className="flex flex-col justify-between gap-3 border-t border-brand-deep/15 py-4 sm:flex-row sm:items-center"
          >
            <div>
              <p className="font-serif text-lg text-brand-deep">{item.title}</p>
              <p className="mt-1 text-sm text-brand-deep/60">
                核銷碼 {item.code} · 至 {item.until}
              </p>
            </div>
            <span
              className={`text-sm ${
                item.status === "可使用" ? "text-brand-teal" : "text-brand-deep/45"
              }`}
            >
              {item.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
