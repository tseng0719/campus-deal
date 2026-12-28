"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { presentText } from "@/lib/i18n/to-english";
import { dealTypeLabel, offerStatusLabel, type DealType } from "@/lib/offers/deal-type";

export type AnalyticsOffer = {
  id: string;
  title: string;
  titleEn?: string;
  status: string;
  dealType: DealType;
  stockTotal: number;
  stockRemaining: number;
};

export type AnalyticsCoupon = {
  offerId: string;
  status: string;
  claimedOn: string;
  redeemedOn: string;
  expiresOn: string;
};

type Range = "7" | "30" | "90" | "all" | "custom";
type Grain = "day" | "week" | "month";
type Metric = "both" | "claimed" | "redeemed";
type ChartKind = "bar" | "line";
type SortKey = "claimed" | "redeemed" | "rate";

const CLAIM = "#9dad91";
const REDEEM = "#314d45";
const DAY = 86_400_000;

const toTime = (date: string) => Date.parse(`${date}T00:00:00Z`);
const toDate = (time: number) => new Date(time).toISOString().slice(0, 10);
const shift = (date: string, days: number) => toDate(toTime(date) + days * DAY);
const percent = (part: number, total: number) => (total ? Math.round((part / total) * 100) : 0);

function bucketOf(date: string, grain: Grain) {
  if (grain === "day") return date;
  if (grain === "month") return `${date.slice(0, 7)}-01`;
  const weekday = (new Date(toTime(date)).getUTCDay() + 6) % 7;
  return shift(date, -weekday);
}

function nextBucket(date: string, grain: Grain) {
  if (grain === "day") return shift(date, 1);
  if (grain === "week") return shift(date, 7);
  const next = new Date(toTime(date));
  next.setUTCMonth(next.getUTCMonth() + 1);
  return toDate(next.getTime());
}

function bucketLabel(date: string, grain: Grain, en = false) {
  if (grain === "month") return date.slice(0, 7).replace("-", "/");
  const short = date.slice(5).replace("-", "/");
  return grain === "week" ? (en ? `Week of ${short}` : `${short} 週`) : short;
}

const selectClass =
  "mt-1.5 w-full min-w-0 rounded-xl border border-brand-deep/15 bg-brand-surface px-3 py-2 text-sm text-brand-ink outline-none focus:border-brand-teal";
const panel = "rounded-2xl border border-brand-deep/10 bg-brand-surface/80 p-4 sm:p-5";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block min-w-0 text-xs font-medium text-brand-muted">
      {label}
      {children}
    </label>
  );
}

export function MerchantAnalytics({
  offers,
  coupons,
  today,
}: {
  offers: AnalyticsOffer[];
  coupons: AnalyticsCoupon[];
  today: string;
}) {
  const { locale } = useLocale();
  const en = locale === "en";
  const L = (zh: string, english: string) => (en ? english : zh);
  const [range, setRange] = useState<Range>("30");
  const [customFrom, setCustomFrom] = useState(shift(today, -29));
  const [customTo, setCustomTo] = useState(today);
  const [offerId, setOfferId] = useState("");
  const [dealType, setDealType] = useState("");
  const [status, setStatus] = useState("");
  const [grain, setGrain] = useState<Grain>("day");
  const [metric, setMetric] = useState<Metric>("both");
  const [chart, setChart] = useState<ChartKind>("bar");
  const [sort, setSort] = useState<SortKey>("claimed");
  const [hover, setHover] = useState<number | null>(null);
  const chartRef = useRef<HTMLDivElement>(null);
  const [chartWidth, setChartWidth] = useState(720);

  useEffect(() => {
    const node = chartRef.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => setChartWidth(Math.max(260, Math.round(entry.contentRect.width))));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const statuses = useMemo(() => [...new Set(offers.map((offer) => offer.status))], [offers]);
  const candidates = offers.filter(
    (offer) => (!dealType || offer.dealType === dealType) && (!status || offer.status === status),
  );
  const activeOffer = candidates.some((offer) => offer.id === offerId) ? offerId : "";
  const selected = activeOffer ? candidates.filter((offer) => offer.id === activeOffer) : candidates;

  const earliest = coupons.reduce((min, coupon) => (coupon.claimedOn && coupon.claimedOn < min ? coupon.claimedOn : min), today);
  let from = range === "all" ? earliest : range === "custom" ? customFrom || today : shift(today, -(Number(range) - 1));
  let to = range === "custom" ? customTo || today : today;
  if (from > to) [from, to] = [to, from];

  const spanDays = Math.round((toTime(to) - toTime(from)) / DAY) + 1;
  const effectiveGrain: Grain = grain === "day" && spanDays > 120 ? (spanDays > 730 ? "month" : "week") : grain;

  const ids = new Set(selected.map((offer) => offer.id));
  const inRange = (date: string) => Boolean(date) && date >= from && date <= to;
  const scoped = coupons.filter((coupon) => ids.has(coupon.offerId));
  const claims = scoped.filter((coupon) => inRange(coupon.claimedOn));
  const redemptions = scoped.filter((coupon) => inRange(coupon.redeemedOn));
  const usedFromClaims = claims.filter((coupon) => coupon.redeemedOn).length;

  const buckets = new Map<string, { date: string; claimed: number; redeemed: number }>();
  for (let date = bucketOf(from, effectiveGrain); date <= to; date = nextBucket(date, effectiveGrain)) {
    buckets.set(date, { date, claimed: 0, redeemed: 0 });
  }
  for (const coupon of claims) buckets.get(bucketOf(coupon.claimedOn, effectiveGrain))!.claimed += 1;
  for (const coupon of redemptions) buckets.get(bucketOf(coupon.redeemedOn, effectiveGrain))!.redeemed += 1;
  const series = [...buckets.values()];

  const rows = selected
    .map((offer) => {
      const list = claims.filter((coupon) => coupon.offerId === offer.id);
      const redeemed = redemptions.filter((coupon) => coupon.offerId === offer.id).length;
      const used = list.filter((coupon) => coupon.redeemedOn).length;
      return { ...offer, claimed: list.length, redeemed, rate: percent(used, list.length) };
    })
    .sort((a, b) => b[sort] - a[sort] || b.claimed - a.claimed);

  const breakdown = [
    { label: L("已核銷", "Redeemed"), color: REDEEM, value: usedFromClaims },
    {
      label: L("未使用", "Unused"),
      color: "#e2c17c",
      value: claims.filter((c) => !c.redeemedOn && c.status === "claimed" && (!c.expiresOn || c.expiresOn >= today)).length,
    },
    {
      label: L("已過期", "Expired"),
      color: "#c98c7c",
      value: claims.filter(
        (c) => !c.redeemedOn && (c.status === "expired" || (c.status === "claimed" && c.expiresOn && c.expiresOn < today)),
      ).length,
    },
    { label: L("已取消", "Cancelled"), color: "#b8b2a5", value: claims.filter((c) => !c.redeemedOn && c.status === "cancelled").length },
  ];

  const remaining = selected.reduce((sum, offer) => sum + offer.stockRemaining, 0);
  const total = selected.reduce((sum, offer) => sum + offer.stockTotal, 0);

  function reset() {
    setRange("30");
    setOfferId("");
    setDealType("");
    setStatus("");
    setGrain("day");
    setMetric("both");
    setChart("bar");
    setSort("claimed");
  }

  function exportCsv() {
    const cell = (value: string | number) => {
      const text = String(value);
      const safe = /^[=+\-@]/.test(text) ? `'${text}` : text;
      return `"${safe.replace(/"/g, '""')}"`;
    };
    const lines = [
      [L("期間", "Period"), `${from} ${L("至", "to")} ${to}`],
      [L("優惠", "Offer"), L("類型", "Type"), L("狀態", "Status"), L("發放", "Stock"), L("剩餘", "Left"), L("領取", "Claims"), L("核銷", "Redeemed"), L("核銷率", "Rate")],
      ...rows.map((row) => [
        presentText(locale, row.title, row.titleEn),
        dealTypeLabel(row.dealType, en),
        offerStatusLabel(row.status, en),
        row.stockTotal,
        row.stockRemaining,
        row.claimed,
        row.redeemed,
        `${row.rate}%`,
      ]),
      [],
      [L("日期", "Date"), L("領取", "Claims"), L("核銷", "Redeemed")],
      ...series.map((point) => [point.date, point.claimed, point.redeemed]),
    ];
    const blob = new Blob(["\uFEFF" + lines.map((line) => line.map(cell).join(",")).join("\r\n")], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `campus-deal-report-${from}_${to}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const showClaim = metric !== "redeemed";
  const showRedeem = metric !== "claimed";
  const max = Math.max(1, ...series.flatMap((p) => [showClaim ? p.claimed : 0, showRedeem ? p.redeemed : 0]));
  const W = chartWidth;
  const H = W < 480 ? 200 : 240;
  const pad = { l: 32, r: 12, t: 12, b: 28 };
  const plotW = W - pad.l - pad.r;
  const plotH = H - pad.t - pad.b;
  const step = plotW / Math.max(1, series.length);
  const x = (i: number) => pad.l + step * i + step / 2;
  const y = (v: number) => pad.t + plotH - (v / max) * plotH;
  const ticks = [...new Set([0, Math.ceil(max / 2), max])];
  const labelEvery = Math.max(1, Math.ceil(series.length / Math.max(3, Math.floor(plotW / 70))));
  const active = hover !== null ? series[hover] : undefined;
  const compareMax = Math.max(1, ...rows.flatMap((row) => [row.claimed, row.redeemed]));

  return (
    <div className="mt-6 space-y-5">
      <section className={panel} aria-label={L("報表篩選", "Report filters")}>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field label={L("期間", "Period")}>
            <select value={range} onChange={(e) => setRange(e.target.value as Range)} className={selectClass}>
              <option value="7">{L("最近 7 天", "Last 7 days")}</option>
              <option value="30">{L("最近 30 天", "Last 30 days")}</option>
              <option value="90">{L("最近 90 天", "Last 90 days")}</option>
              <option value="all">{L("全部期間", "All time")}</option>
              <option value="custom">{L("自訂期間", "Custom")}</option>
            </select>
          </Field>
          <Field label={L("優惠類型", "Offer type")}>
            <select value={dealType} onChange={(e) => setDealType(e.target.value)} className={selectClass}>
              <option value="">{L("全部類型", "All types")}</option>
              <option value="merchant_deal">{dealTypeLabel("merchant_deal", en)}</option>
              <option value="campus_partnership">{dealTypeLabel("campus_partnership", en)}</option>
            </select>
          </Field>
          <Field label={L("優惠狀態", "Offer status")}>
            <select value={status} onChange={(e) => setStatus(e.target.value)} className={selectClass}>
              <option value="">{L("全部狀態", "All statuses")}</option>
              {statuses.map((item) => (
                <option key={item} value={item}>
                  {offerStatusLabel(item, en)}
                </option>
              ))}
            </select>
          </Field>
          <Field label={L("優惠活動", "Offer")}>
            <select value={activeOffer} onChange={(e) => setOfferId(e.target.value)} className={selectClass}>
              <option value="">{L(`全部優惠（${candidates.length}）`, `All offers (${candidates.length})`)}</option>
              {candidates.map((offer) => (
                <option key={offer.id} value={offer.id}>
                  {presentText(locale, offer.title, offer.titleEn)}
                </option>
              ))}
            </select>
          </Field>
          {range === "custom" ? (
            <>
              <Field label={L("開始日期", "Start date")}>
                <input type="date" value={customFrom} max={today} onChange={(e) => setCustomFrom(e.target.value)} className={selectClass} />
              </Field>
              <Field label={L("結束日期", "End date")}>
                <input type="date" value={customTo} max={today} onChange={(e) => setCustomTo(e.target.value)} className={selectClass} />
              </Field>
            </>
          ) : null}
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
          <p className="text-brand-muted" aria-live="polite">
            {from} {L("至", "to")} {to} · {selected.length} {L("項優惠", "offers")}
          </p>
          <div className="flex gap-2">
            <button type="button" onClick={reset} className="rounded-full border border-brand-deep/20 px-4 py-1.5 text-brand-deep hover:bg-brand-sage/20">
              {L("重設", "Reset")}
            </button>
            <button type="button" onClick={exportCsv} className="rounded-full bg-brand-deep px-4 py-1.5 text-brand-cream hover:bg-brand-teal">
              {L("匯出 CSV", "Export CSV")}
            </button>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: L("領取數", "Claims"), value: String(claims.length), hint: L("公式：所選期間內學生領取的優惠券張數", "Coupons claimed in the selected period") },
          { label: L("核銷數", "Redemptions"), value: String(redemptions.length), hint: L("公式：所選期間內完成核銷的張數", "Coupons redeemed in the selected period") },
          { label: L("核銷率", "Redemption rate"), value: `${percent(usedFromClaims, claims.length)}%`, hint: L("公式：期間內已核銷張數 ÷ 期間內領取張數 × 100", "Redeemed in period ÷ claimed in period × 100") },
          { label: L("剩餘數量", "Remaining"), value: String(remaining), hint: L(`公式：發放總數 − 已領取張數。共發放 ${total} 張`, `Stock minus claims. ${total} issued`) },
        ].map((stat) => (
          <div key={stat.label} className={panel}>
            <p className="text-xs tracking-[0.14em] text-brand-teal">{stat.label}</p>
            <p className="mt-1 font-serif text-3xl text-brand-deep">{stat.value}</p>
            <p className="mt-1 text-xs text-brand-muted">{stat.hint}</p>
          </div>
        ))}
      </div>

      <section className={panel}>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-serif text-xl text-brand-deep">{L("趨勢報表", "Trend report")}</h2>
          <div className="grid w-full grid-cols-2 gap-2 sm:w-auto sm:min-w-[24rem] sm:grid-cols-3">
            <Field label={L("指標", "Metric")}>
              <select value={metric} onChange={(e) => setMetric(e.target.value as Metric)} className={selectClass}>
                <option value="both">{L("領取與核銷", "Claims and redemptions")}</option>
                <option value="claimed">{L("只看領取", "Claims only")}</option>
                <option value="redeemed">{L("只看核銷", "Redemptions only")}</option>
              </select>
            </Field>
            <Field label={L("時間單位", "Grain")}>
              <select value={grain} onChange={(e) => setGrain(e.target.value as Grain)} className={selectClass}>
                <option value="day">{L("每日", "Daily")}</option>
                <option value="week">{L("每週", "Weekly")}</option>
                <option value="month">{L("每月", "Monthly")}</option>
              </select>
            </Field>
            <Field label={L("圖表", "Chart")}>
              <select value={chart} onChange={(e) => setChart(e.target.value as ChartKind)} className={selectClass}>
                <option value="bar">{L("長條圖", "Bar")}</option>
                <option value="line">{L("折線圖", "Line")}</option>
              </select>
            </Field>
          </div>
        </div>

        <div className="mt-4 flex min-h-6 flex-wrap items-center gap-4 text-xs text-brand-muted">
          {showClaim ? (
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm" style={{ background: CLAIM }} />
              {L("領取", "Claims")}{active ? ` ${active.claimed}` : ""}
            </span>
          ) : null}
          {showRedeem ? (
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm" style={{ background: REDEEM }} />
              {L("核銷", "Redeemed")}{active ? ` ${active.redeemed}` : ""}
            </span>
          ) : null}
          <span className="ml-auto text-brand-deep">
            {active ? bucketLabel(active.date, effectiveGrain, en) : L("移到圖表上查看數值", "Hover the chart to see values")}
          </span>
        </div>

        <div ref={chartRef} className="mt-2">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={L("領取與核銷趨勢", "Claims and redemptions trend")} onMouseLeave={() => setHover(null)}>
            {ticks.map((tick) => (
              <g key={tick}>
                <line x1={pad.l} x2={W - pad.r} y1={y(tick)} y2={y(tick)} stroke="rgba(49,77,69,0.1)" />
                <text x={pad.l - 8} y={y(tick) + 4} textAnchor="end" fontSize="11" fill="#5d6d66">
                  {tick}
                </text>
              </g>
            ))}
            {hover !== null && active ? (
              <rect x={pad.l + step * hover} y={pad.t} width={step} height={plotH} fill="rgba(157,173,145,0.15)" />
            ) : null}
            {chart === "bar"
              ? series.map((point, i) => {
                  const bars = [
                    ...(showClaim ? [{ v: point.claimed, c: CLAIM }] : []),
                    ...(showRedeem ? [{ v: point.redeemed, c: REDEEM }] : []),
                  ];
                  const group = Math.min(step * 0.75, 48);
                  const width = group / bars.length;
                  return bars.map((bar, j) => (
                    <rect
                      key={`${point.date}-${j}`}
                      x={x(i) - group / 2 + width * j}
                      y={y(bar.v)}
                      width={Math.max(1, width - 1)}
                      height={(bar.v / max) * plotH}
                      rx={Math.min(3, width / 3)}
                      fill={bar.c}
                    />
                  ));
                })
              : (
                  [
                    ...(showClaim ? [{ key: "claimed" as const, c: CLAIM }] : []),
                    ...(showRedeem ? [{ key: "redeemed" as const, c: REDEEM }] : []),
                  ]
                ).map((line) => (
                  <g key={line.key}>
                    <polyline
                      fill="none"
                      stroke={line.c}
                      strokeWidth="2.5"
                      strokeLinejoin="round"
                      points={series.map((p, i) => `${x(i)},${y(p[line.key])}`).join(" ")}
                    />
                    {series.map((p, i) =>
                      p[line.key] > 0 || series.length <= 31 ? (
                        <circle key={p.date} cx={x(i)} cy={y(p[line.key])} r={hover === i ? 5 : 3} fill={line.c} />
                      ) : null,
                    )}
                  </g>
                ))}
            {series.map((point, i) => (
              <g key={point.date}>
                {i % labelEvery === 0 ? (
                  <text x={x(i)} y={H - 8} textAnchor="middle" fontSize="11" fill="#5d6d66">
                    {bucketLabel(point.date, effectiveGrain, en)}
                  </text>
                ) : null}
                <rect
                  x={pad.l + step * i}
                  y={pad.t}
                  width={step}
                  height={plotH}
                  fill="transparent"
                  onMouseEnter={() => setHover(i)}
                  onClick={() => setHover(i)}
                >
                  <title>{`${bucketLabel(point.date, effectiveGrain, en)}: ${L("領取", "Claims")} ${point.claimed}, ${L("核銷", "Redeemed")} ${point.redeemed}`}</title>
                </rect>
              </g>
            ))}
          </svg>
        </div>
        {effectiveGrain !== grain ? (
          <p className="mt-2 text-xs text-brand-muted">{L(`期間較長，已自動改用${effectiveGrain === "week" ? "每週" : "每月"}顯示。`, `The range is long, so the chart is grouped by ${effectiveGrain === "week" ? "week" : "month"}.`)}</p>
        ) : null}
        {!claims.length && !redemptions.length ? (
          <p className="mt-2 text-sm text-brand-muted">{L("這個條件下沒有領取或核銷紀錄。", "No claims or redemptions match these filters.")}</p>
        ) : null}
      </section>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <section className={panel}>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="font-serif text-xl text-brand-deep">{L("優惠比較長條圖", "Offer comparison")}</h2>
            <div className="w-36">
              <Field label={L("排序", "Sort")}>
                <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className={selectClass}>
                  <option value="claimed">{L("領取數", "Claims")}</option>
                  <option value="redeemed">{L("核銷數", "Redemptions")}</option>
                  <option value="rate">{L("核銷率", "Rate")}</option>
                </select>
              </Field>
            </div>
          </div>
          <div className="mt-4 flex h-52 items-end gap-2" role="img" aria-label={L("優惠比較長條圖", "Offer comparison")}>
            {rows.slice(0, 8).map((row) => (
              <button
                key={row.id}
                type="button"
                className="flex min-w-0 flex-1 flex-col items-center justify-end gap-1"
                onClick={() => setOfferId(row.id)}
                title={`${presentText(locale, row.title, row.titleEn)}: ${L("領取", "Claims")} ${row.claimed}, ${L("核銷", "Redeemed")} ${row.redeemed}`}
              >
                <span className="text-[11px] text-brand-deep">{row.claimed}</span>
                <span className="flex h-36 w-full items-end justify-center gap-0.5">
                  <span className="w-2.5" style={{ height: `${Math.max(6, (row.claimed / compareMax) * 144)}px`, background: CLAIM }} />
                  <span className="w-2.5" style={{ height: `${Math.max(6, (row.redeemed / compareMax) * 144)}px`, background: REDEEM }} />
                </span>
                <span className="w-full truncate text-center text-[11px] text-brand-muted">{presentText(locale, row.title, row.titleEn)}</span>
              </button>
            ))}
            {!rows.length ? <p className="text-sm text-brand-muted">{L("沒有符合條件的優惠。", "No offers match these filters.")}</p> : null}
          </div>
          {rows.length ? <p className="mt-4 text-xs text-brand-muted">{L("點選優惠可只查看該項報表。", "Select an offer to view only that report.")}</p> : null}
        </section>

        <section className={panel}>
          <h2 className="font-serif text-xl text-brand-deep">{L("優惠券狀態圓餅圖", "Coupon status")}</h2>
          <div className="mt-4 flex flex-wrap items-center gap-5">
            <svg viewBox="0 0 42 42" className="h-36 w-36 shrink-0 -rotate-90" role="img" aria-label={L("優惠券狀態分布", "Coupon status breakdown")}>
              <circle cx="21" cy="21" r="15.915" fill="none" stroke="#e7e0d2" strokeWidth="6" />
              {breakdown.map((item, index) => {
                const portion = claims.length ? (item.value / claims.length) * 100 : 0;
                const before = breakdown.slice(0, index).reduce((sum, b) => sum + b.value, 0);
                const offset = claims.length ? (before / claims.length) * 100 : 0;
                return portion ? (
                  <circle
                    key={item.label}
                    cx="21"
                    cy="21"
                    r="15.915"
                    fill="none"
                    stroke={item.color}
                    strokeWidth="6"
                    strokeDasharray={`${portion} ${100 - portion}`}
                    strokeDashoffset={-offset}
                  />
                ) : null;
              })}
            </svg>
            <ul className="min-w-[8rem] flex-1 space-y-2 text-sm text-brand-deep">
              {breakdown.map((item) => (
                <li key={item.label} className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-sm" style={{ background: item.color }} />
                  <span className="flex-1">{item.label}</span>
                  <span className="text-brand-muted">
                    {item.value} ({percent(item.value, claims.length)}%)
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <p className="mt-4 text-xs text-brand-muted">{L("統計所選期間內領取的優惠券。", "Counts coupons claimed in the selected period.")}</p>
        </section>
      </div>

      <section className={`${panel} overflow-x-auto`}>
        <h2 className="font-serif text-xl text-brand-deep">{L("明細", "Details")}</h2>
        <table className="mt-3 w-full min-w-[40rem] text-left text-sm">
          <thead className="border-b border-brand-deep/15 text-brand-muted">
            <tr>
              {[L("優惠", "Offer"), L("狀態", "Status"), L("發放", "Stock"), L("剩餘", "Left"), L("領取", "Claims"), L("核銷", "Redeemed"), L("核銷率", "Rate")].map((head) => (
                <th key={head} className="py-2 pr-3 font-medium">
                  {head}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-b border-brand-deep/8">
                <td className="py-3 pr-3 text-brand-deep">{presentText(locale, row.title, row.titleEn)}</td>
                <td className="py-3 pr-3 text-brand-muted">{offerStatusLabel(row.status, en)}</td>
                <td className="py-3 pr-3">{row.stockTotal}</td>
                <td className="py-3 pr-3">{row.stockRemaining}</td>
                <td className="py-3 pr-3">{row.claimed}</td>
                <td className="py-3 pr-3">{row.redeemed}</td>
                <td className="py-3">{row.rate}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
