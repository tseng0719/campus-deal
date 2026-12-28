"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { dealTypeLabel, offerStatusLabel, type DealType } from "@/lib/offers/deal-type";

export type AnalyticsOffer = {
  id: string;
  title: string;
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

function bucketLabel(date: string, grain: Grain) {
  if (grain === "month") return date.slice(0, 7).replace("-", "/");
  const short = date.slice(5).replace("-", "/");
  return grain === "week" ? `${short} 週` : short;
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
    { label: "已核銷", color: REDEEM, value: usedFromClaims },
    {
      label: "未使用",
      color: "#e2c17c",
      value: claims.filter((c) => !c.redeemedOn && c.status === "claimed" && (!c.expiresOn || c.expiresOn >= today)).length,
    },
    {
      label: "已過期",
      color: "#c98c7c",
      value: claims.filter(
        (c) => !c.redeemedOn && (c.status === "expired" || (c.status === "claimed" && c.expiresOn && c.expiresOn < today)),
      ).length,
    },
    { label: "已取消", color: "#b8b2a5", value: claims.filter((c) => !c.redeemedOn && c.status === "cancelled").length },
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
      ["期間", `${from} 至 ${to}`],
      ["優惠", "類型", "狀態", "發放", "剩餘", "領取", "核銷", "核銷率"],
      ...rows.map((row) => [
        row.title,
        dealTypeLabel(row.dealType),
        offerStatusLabel(row.status),
        row.stockTotal,
        row.stockRemaining,
        row.claimed,
        row.redeemed,
        `${row.rate}%`,
      ]),
      [],
      ["日期", "領取", "核銷"],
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
      <section className={panel} aria-label="報表篩選">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="期間">
            <select value={range} onChange={(e) => setRange(e.target.value as Range)} className={selectClass}>
              <option value="7">最近 7 天</option>
              <option value="30">最近 30 天</option>
              <option value="90">最近 90 天</option>
              <option value="all">全部期間</option>
              <option value="custom">自訂期間</option>
            </select>
          </Field>
          <Field label="優惠類型">
            <select value={dealType} onChange={(e) => setDealType(e.target.value)} className={selectClass}>
              <option value="">全部類型</option>
              <option value="merchant_deal">{dealTypeLabel("merchant_deal")}</option>
              <option value="campus_partnership">{dealTypeLabel("campus_partnership")}</option>
            </select>
          </Field>
          <Field label="優惠狀態">
            <select value={status} onChange={(e) => setStatus(e.target.value)} className={selectClass}>
              <option value="">全部狀態</option>
              {statuses.map((item) => (
                <option key={item} value={item}>
                  {offerStatusLabel(item)}
                </option>
              ))}
            </select>
          </Field>
          <Field label="優惠活動">
            <select value={activeOffer} onChange={(e) => setOfferId(e.target.value)} className={selectClass}>
              <option value="">全部優惠（{candidates.length}）</option>
              {candidates.map((offer) => (
                <option key={offer.id} value={offer.id}>
                  {offer.title}
                </option>
              ))}
            </select>
          </Field>
          {range === "custom" ? (
            <>
              <Field label="開始日期">
                <input type="date" value={customFrom} max={today} onChange={(e) => setCustomFrom(e.target.value)} className={selectClass} />
              </Field>
              <Field label="結束日期">
                <input type="date" value={customTo} max={today} onChange={(e) => setCustomTo(e.target.value)} className={selectClass} />
              </Field>
            </>
          ) : null}
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
          <p className="text-brand-muted" aria-live="polite">
            {from} 至 {to} · {selected.length} 項優惠
          </p>
          <div className="flex gap-2">
            <button type="button" onClick={reset} className="rounded-full border border-brand-deep/20 px-4 py-1.5 text-brand-deep hover:bg-brand-sage/20">
              重設
            </button>
            <button type="button" onClick={exportCsv} className="rounded-full bg-brand-deep px-4 py-1.5 text-brand-cream hover:bg-brand-teal">
              匯出 CSV
            </button>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "領取數", value: String(claims.length), hint: "期間內領取" },
          { label: "核銷數", value: String(redemptions.length), hint: "期間內完成核銷" },
          { label: "核銷率", value: `${percent(usedFromClaims, claims.length)}%`, hint: "期間內領取且已核銷" },
          { label: "剩餘數量", value: String(remaining), hint: `共發放 ${total} 張` },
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
          <h2 className="font-serif text-xl text-brand-deep">趨勢報表</h2>
          <div className="grid w-full grid-cols-2 gap-2 sm:w-auto sm:min-w-[24rem] sm:grid-cols-3">
            <Field label="指標">
              <select value={metric} onChange={(e) => setMetric(e.target.value as Metric)} className={selectClass}>
                <option value="both">領取與核銷</option>
                <option value="claimed">只看領取</option>
                <option value="redeemed">只看核銷</option>
              </select>
            </Field>
            <Field label="時間單位">
              <select value={grain} onChange={(e) => setGrain(e.target.value as Grain)} className={selectClass}>
                <option value="day">每日</option>
                <option value="week">每週</option>
                <option value="month">每月</option>
              </select>
            </Field>
            <Field label="圖表">
              <select value={chart} onChange={(e) => setChart(e.target.value as ChartKind)} className={selectClass}>
                <option value="bar">長條圖</option>
                <option value="line">折線圖</option>
              </select>
            </Field>
          </div>
        </div>

        <div className="mt-4 flex min-h-6 flex-wrap items-center gap-4 text-xs text-brand-muted">
          {showClaim ? (
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm" style={{ background: CLAIM }} />
              領取{active ? ` ${active.claimed}` : ""}
            </span>
          ) : null}
          {showRedeem ? (
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm" style={{ background: REDEEM }} />
              核銷{active ? ` ${active.redeemed}` : ""}
            </span>
          ) : null}
          <span className="ml-auto text-brand-deep">
            {active ? bucketLabel(active.date, effectiveGrain) : "移到圖表上查看數值"}
          </span>
        </div>

        <div ref={chartRef} className="mt-2">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="領取與核銷趨勢" onMouseLeave={() => setHover(null)}>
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
                    {bucketLabel(point.date, effectiveGrain)}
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
                  <title>{`${bucketLabel(point.date, effectiveGrain)}：領取 ${point.claimed}，核銷 ${point.redeemed}`}</title>
                </rect>
              </g>
            ))}
          </svg>
        </div>
        {effectiveGrain !== grain ? (
          <p className="mt-2 text-xs text-brand-muted">期間較長，已自動改用{effectiveGrain === "week" ? "每週" : "每月"}顯示。</p>
        ) : null}
        {!claims.length && !redemptions.length ? (
          <p className="mt-2 text-sm text-brand-muted">這個條件下沒有領取或核銷紀錄。</p>
        ) : null}
      </section>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <section className={panel}>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="font-serif text-xl text-brand-deep">優惠比較</h2>
            <div className="w-36">
              <Field label="排序">
                <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className={selectClass}>
                  <option value="claimed">領取數</option>
                  <option value="redeemed">核銷數</option>
                  <option value="rate">核銷率</option>
                </select>
              </Field>
            </div>
          </div>
          <ul className="mt-4 space-y-4">
            {rows.slice(0, 8).map((row) => (
              <li key={row.id}>
                <button type="button" onClick={() => setOfferId(row.id)} className="w-full text-left">
                  <span className="flex justify-between gap-3 text-sm text-brand-deep">
                    <span className="truncate">{row.title}</span>
                    <span className="shrink-0 text-xs text-brand-muted">
                      領取 {row.claimed} · 核銷 {row.redeemed} · {row.rate}%
                    </span>
                  </span>
                  <span className="mt-1.5 block h-2 rounded-full bg-brand-deep/8">
                    <span className="block h-2 rounded-full" style={{ width: `${(row.claimed / compareMax) * 100}%`, background: CLAIM }} />
                  </span>
                  <span className="mt-1 block h-2 rounded-full bg-brand-deep/8">
                    <span className="block h-2 rounded-full" style={{ width: `${(row.redeemed / compareMax) * 100}%`, background: REDEEM }} />
                  </span>
                </button>
              </li>
            ))}
            {!rows.length ? <li className="text-sm text-brand-muted">沒有符合條件的優惠。</li> : null}
          </ul>
          {rows.length ? <p className="mt-4 text-xs text-brand-muted">點選優惠可只查看該項報表。</p> : null}
        </section>

        <section className={panel}>
          <h2 className="font-serif text-xl text-brand-deep">優惠券狀態</h2>
          <div className="mt-4 flex flex-wrap items-center gap-5">
            <svg viewBox="0 0 42 42" className="h-36 w-36 shrink-0 -rotate-90" role="img" aria-label="優惠券狀態分布">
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
                    {item.value}（{percent(item.value, claims.length)}%）
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <p className="mt-4 text-xs text-brand-muted">統計所選期間內領取的優惠券。</p>
        </section>
      </div>

      <section className={`${panel} overflow-x-auto`}>
        <h2 className="font-serif text-xl text-brand-deep">明細</h2>
        <table className="mt-3 w-full min-w-[40rem] text-left text-sm">
          <thead className="border-b border-brand-deep/15 text-brand-muted">
            <tr>
              {["優惠", "狀態", "發放", "剩餘", "領取", "核銷", "核銷率"].map((head) => (
                <th key={head} className="py-2 pr-3 font-medium">
                  {head}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-b border-brand-deep/8">
                <td className="py-3 pr-3 text-brand-deep">{row.title}</td>
                <td className="py-3 pr-3 text-brand-muted">{offerStatusLabel(row.status)}</td>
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
