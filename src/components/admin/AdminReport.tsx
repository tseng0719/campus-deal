"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { QueueBadge, queueTotal, useAdminQueue, type AdminQueueItem } from "@/components/admin/AdminQueue";
import type { ReportDataset, ReportRecord } from "@/lib/admin-report";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { presentText } from "@/lib/i18n/to-english";

type Range = "7" | "30" | "90" | "all" | "custom";
type Grain = "day" | "week" | "month";
type ChartKind = "bar" | "line";
type Dimension = "category" | "school" | "status";

const COLORS = ["#314d45", "#9dad91", "#e2c17c", "#c98c7c", "#a8c8cf", "#6d8474", "#b08968", "#8c9aa6"];
const DAY = 86_400_000;

const statusLabels: Record<string, { zh: string; en: string }> = {
  draft: { zh: "草稿", en: "Draft" },
  pending: { zh: "待審核", en: "Pending" },
  pending_review: { zh: "審核中", en: "In review" },
  published: { zh: "已上架", en: "Published" },
  approved: { zh: "已通過", en: "Approved" },
  verified: { zh: "已驗證", en: "Verified" },
  unverified: { zh: "未驗證", en: "Unverified" },
  rejected: { zh: "未通過", en: "Rejected" },
  revision_required: { zh: "需補件", en: "Needs revision" },
  withdrawn: { zh: "已撤回", en: "Withdrawn" },
  expired: { zh: "已過期", en: "Expired" },
  archived: { zh: "已下架", en: "Archived" },
  suspended: { zh: "已暫停", en: "Suspended" },
  open: { zh: "待處理", en: "Open" },
  in_review: { zh: "處理中", en: "In review" },
  reviewing: { zh: "處理中", en: "In review" },
  resolved: { zh: "已結案", en: "Resolved" },
  dismissed: { zh: "不成立", en: "Dismissed" },
  claimed: { zh: "未使用", en: "Unused" },
  used: { zh: "已核銷", en: "Redeemed" },
  cancelled: { zh: "已取消", en: "Cancelled" },
  merchant: { zh: "商家", en: "Merchant" },
  admin: { zh: "管理員", en: "Admin" },
  university_admin: { zh: "學校管理員", en: "School admin" },
  super_admin: { zh: "最高管理員", en: "Super admin" },
};
const PENDING = new Set(["pending", "pending_review", "open", "in_review", "reviewing"]);
const DONE = new Set(["published", "approved", "verified", "resolved", "used"]);
const statusLabel = (status: string, en: boolean) => {
  const label = statusLabels[status];
  if (!label) return status;
  return en ? label.en : label.zh;
};

const toTime = (date: string) => Date.parse(`${date}T00:00:00Z`);
const toDate = (time: number) => new Date(time).toISOString().slice(0, 10);
const shift = (date: string, days: number) => toDate(toTime(date) + days * DAY);
const percent = (part: number, total: number) => (total ? Math.round((part / total) * 100) : 0);

function bucketOf(date: string, grain: Grain) {
  if (grain === "day") return date;
  if (grain === "month") return `${date.slice(0, 7)}-01`;
  return shift(date, -((new Date(toTime(date)).getUTCDay() + 6) % 7));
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

function countBy(records: ReportRecord[], key: Dimension, en: boolean, locale: "zh-TW" | "en") {
  const counts = new Map<string, number>();
  for (const record of records) counts.set(record[key], (counts.get(record[key]) ?? 0) + 1);
  return [...counts.entries()]
    .map(([value, count]) => ({
      value,
      label: key === "status" ? statusLabel(value, en) : presentText(locale, value),
      count,
    }))
    .sort((a, b) => b.count - a.count);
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

export function AdminReport({
  datasets,
  today,
  isSuperAdmin,
  initialQueue,
  initialFrom,
  initialTo,
}: {
  datasets: ReportDataset[];
  today: string;
  isSuperAdmin: boolean;
  initialQueue: AdminQueueItem[];
  initialFrom?: string;
  initialTo?: string;
}) {
  const { locale } = useLocale();
  const en = locale === "en";
  const L = (zh: string, english: string) => (en ? english : zh);
  const queue = useAdminQueue(initialQueue);
  const [range, setRange] = useState<Range>(initialFrom ? "custom" : "30");
  const [customFrom, setCustomFrom] = useState(initialFrom || shift(today, -29));
  const [customTo, setCustomTo] = useState(initialTo || today);
  const [datasetKey, setDatasetKey] = useState(datasets[0]?.key ?? "");
  const [school, setSchool] = useState("");
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");
  const [grain, setGrain] = useState<Grain>("day");
  const [chart, setChart] = useState<ChartKind>("bar");
  const [dimension, setDimension] = useState<Dimension>("category");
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

  const dataset = datasets.find((item) => item.key === datasetKey) ?? datasets[0];
  const schools = isSuperAdmin
    ? [...new Set(datasets.filter((d) => d.hasSchool).flatMap((d) => d.records.map((r) => r.school)))].sort((a, b) =>
        a.localeCompare(b, "zh-Hant"),
      )
    : [];

  const earliest = datasets.reduce(
    (min, d) => d.records.reduce((m, r) => (r.date && r.date < m ? r.date : m), min),
    today,
  );
  let from = range === "all" ? earliest : range === "custom" ? customFrom || today : shift(today, -(Number(range) - 1));
  let to = range === "custom" ? customTo || today : today;
  if (from > to) [from, to] = [to, from];
  const spanDays = Math.round((toTime(to) - toTime(from)) / DAY) + 1;
  const prevFrom = shift(from, -spanDays);
  const prevTo = shift(from, -1);
  const effectiveGrain: Grain = grain === "day" && spanDays > 120 ? (spanDays > 730 ? "month" : "week") : grain;

  const bySchool = (d: ReportDataset) => (school && d.hasSchool ? d.records.filter((r) => r.school === school) : d.records);
  const inRange = (r: ReportRecord) => r.date >= from && r.date <= to;

  const scoped = bySchool(dataset);
  const statuses = [...new Set(scoped.map((r) => r.status))];
  const categories = dataset.categoryLabel
    ? [...new Set(scoped.map((r) => r.category))].sort((a, b) => a.localeCompare(b, "zh-Hant"))
    : [];
  const activeStatus = statuses.includes(status) ? status : "";
  const activeCategory = categories.includes(category) ? category : "";
  const filtered = scoped.filter(
    (r) => (!activeStatus || r.status === activeStatus) && (!activeCategory || r.category === activeCategory),
  );
  const records = filtered.filter(inRange);
  const previous = filtered.filter((r) => r.date >= prevFrom && r.date <= prevTo).length;
  const pending = records.filter((r) => PENDING.has(r.status)).length;
  const done = records.filter((r) => DONE.has(r.status)).length;

  const buckets = new Map<string, number>();
  for (let date = bucketOf(from, effectiveGrain); date <= to; date = nextBucket(date, effectiveGrain)) {
    buckets.set(date, 0);
  }
  for (const r of records) {
    const key = bucketOf(r.date, effectiveGrain);
    buckets.set(key, (buckets.get(key) ?? 0) + 1);
  }
  const series = [...buckets.entries()].map(([date, value]) => ({ date, value }));

  const dimensions: { key: Dimension; label: string }[] = [
    ...(dataset.categoryLabel ? [{ key: "category" as const, label: presentText(locale, dataset.categoryLabel) }] : []),
    ...(isSuperAdmin && dataset.hasSchool ? [{ key: "school" as const, label: L("學校", "School") }] : []),
    { key: "status", label: L("狀態", "Status") },
  ];
  const activeDimension = dimensions.some((d) => d.key === dimension) ? dimension : dimensions[0].key;
  const breakdown = countBy(records, activeDimension, en, locale);
  const statusCounts = countBy(records, "status", en, locale);

  const summary = datasets.map((d) => {
    const list = bySchool(d).filter(inRange);
    return {
      key: d.key,
      label: presentText(locale, d.label),
      total: list.length,
      pending: list.filter((r) => PENDING.has(r.status)).length,
      done: list.filter((r) => DONE.has(r.status)).length,
      all: bySchool(d).length,
    };
  });

  function chooseDataset(key: string) {
    setDatasetKey(key);
    setStatus("");
    setCategory("");
    setHover(null);
  }

  function reset() {
    setRange("30");
    chooseDataset(datasets[0]?.key ?? "");
    setSchool("");
    setGrain("day");
    setChart("bar");
    setDimension("category");
  }

  function exportCsv() {
    const cell = (value: string | number) => {
      const text = String(value);
      const safe = /^[=+\-@]/.test(text) ? `'${text}` : text;
      return `"${safe.replace(/"/g, '""')}"`;
    };
    const lines: (string | number)[][] = [
      [L("報表", "Report"), presentText(locale, dataset.label)],
      [L("期間", "Period"), `${from} ${L("至", "to")} ${to}`],
      [L("學校", "School"), school ? presentText(locale, school) : isSuperAdmin ? L("全部學校", "All schools") : L("本校", "This school")],
      [L("狀態", "Status"), activeStatus ? statusLabel(activeStatus, en) : L("全部", "All")],
      [],
      [L("日期", "Date"), L("筆數", "Count")],
      ...series.map((p) => [p.date, p.value]),
      [],
      [dimensions.find((d) => d.key === activeDimension)?.label ?? L("分組", "Group"), L("筆數", "Count")],
      ...breakdown.map((b) => [b.label, b.count]),
      [],
      [L("資料", "Dataset"), L("期間筆數", "In period"), L("待處理", "Pending"), L("已完成", "Done"), L("累計", "Total")],
      ...summary.map((s) => [s.label, s.total, s.pending, s.done, s.all]),
    ];
    const blob = new Blob(["\uFEFF" + lines.map((line) => line.map(cell).join(",")).join("\r\n")], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `campus-deal-admin-${dataset.key}-${from}_${to}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const max = Math.max(1, ...series.map((p) => p.value));
  const W = chartWidth;
  const H = W < 480 ? 200 : 240;
  const pad = { l: 36, r: 12, t: 12, b: 28 };
  const plotW = W - pad.l - pad.r;
  const plotH = H - pad.t - pad.b;
  const step = plotW / Math.max(1, series.length);
  const x = (i: number) => pad.l + step * i + step / 2;
  const y = (v: number) => pad.t + plotH - (v / max) * plotH;
  const ticks = [...new Set([0, Math.ceil(max / 2), max])];
  const labelEvery = Math.max(1, Math.ceil(series.length / Math.max(3, Math.floor(plotW / 70))));
  const active = hover !== null ? series[hover] : undefined;
  const totalPending = queueTotal(queue);
  const change = previous ? Math.round(((records.length - previous) / previous) * 100) : null;

  return (
    <div className="mt-6 space-y-5">
      <section className={panel} aria-label={L("待處理事項", "Items to review")}>
        <h2 className="flex items-center gap-2 font-serif text-xl text-brand-deep">
          {L("待處理事項", "Items to review")}
          <QueueBadge count={totalPending} en={en} />
        </h2>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {queue.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-sm text-brand-deep transition-colors hover:border-brand-teal ${
                item.count ? "border-brand-coral/50 bg-brand-peach/30" : "border-brand-deep/10 bg-brand-cream/60"
              }`}
            >
              <span>{presentText(locale, item.label)}</span>
              {item.count ? <QueueBadge count={item.count} en={en} /> : <span className="text-brand-muted">0</span>}
            </Link>
          ))}
        </div>
      </section>

      <section className={panel} aria-label={L("報表篩選", "Report filters")}>
        <div className={`grid gap-3 sm:grid-cols-2 ${isSuperAdmin ? "lg:grid-cols-3" : "lg:grid-cols-4"}`}>
          <Field label={L("報表資料", "Dataset")}>
            <select value={dataset.key} onChange={(e) => chooseDataset(e.target.value)} className={selectClass}>
              {datasets.map((d) => (
                <option key={d.key} value={d.key}>
                  {presentText(locale, d.label)}
                </option>
              ))}
            </select>
          </Field>
          <Field label={L("期間", "Period")}>
            <select value={range} onChange={(e) => setRange(e.target.value as Range)} className={selectClass}>
              <option value="7">{L("最近 7 天", "Last 7 days")}</option>
              <option value="30">{L("最近 30 天", "Last 30 days")}</option>
              <option value="90">{L("最近 90 天", "Last 90 days")}</option>
              <option value="all">{L("全部期間", "All time")}</option>
              <option value="custom">{L("自訂期間", "Custom")}</option>
            </select>
          </Field>
          {isSuperAdmin ? (
            <Field label={L("學校", "School")}>
              <select value={school} onChange={(e) => setSchool(e.target.value)} className={selectClass}>
                <option value="">{L("全部學校", "All schools")}</option>
                {schools.map((name) => (
                  <option key={name} value={name}>
                    {presentText(locale, name)}
                  </option>
                ))}
              </select>
            </Field>
          ) : null}
          <Field label={L("狀態", "Status")}>
            <select value={activeStatus} onChange={(e) => setStatus(e.target.value)} className={selectClass}>
              <option value="">{L("全部狀態", "All statuses")}</option>
              {statuses.map((item) => (
                <option key={item} value={item}>
                  {statusLabel(item, en)}
                </option>
              ))}
            </select>
          </Field>
          {dataset.categoryLabel ? (
            <Field label={presentText(locale, dataset.categoryLabel)}>
              <select value={activeCategory} onChange={(e) => setCategory(e.target.value)} className={selectClass}>
                <option value="">{L(`全部${dataset.categoryLabel}`, `All ${presentText(locale, dataset.categoryLabel)}`)}</option>
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {presentText(locale, item)}
                  </option>
                ))}
              </select>
            </Field>
          ) : null}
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
            {presentText(locale, dataset.label)} · {from} {L("至", "to")} {to}
            {school && !dataset.hasSchool ? L(" · 此資料為全站統計", " · This dataset is site-wide") : ""}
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
          {
            label: L("期間新增", "Added in period"),
            value: String(records.length),
            hint: L(
              `公式：期間內新增筆數。${range === "all" ? "全部期間" : change === null ? `前一期 ${previous} 筆` : `較前一期 ${change > 0 ? "+" : ""}${change}%`}`,
              `Records added in the selected period. ${range === "all" ? "All time" : change === null ? `Previous period ${previous}` : `vs previous ${change > 0 ? "+" : ""}${change}%`}`,
            ),
          },
          { label: L("待處理", "Pending"), value: String(pending), hint: L("公式：期間內狀態仍為待審、待處理或審核中的筆數", "Records still pending, open, or in review") },
          { label: L("已完成", "Done"), value: `${percent(done, records.length)}%`, hint: L(`公式：已完成筆數 ÷ 期間新增 × 100。目前 ${done} 筆`, `Done ÷ added × 100. Currently ${done}`) },
          { label: L("累計總數", "Total"), value: String(filtered.length), hint: L("公式：符合目前篩選、不限期間的總筆數", "All records matching current filters") },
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
          <h2 className="font-serif text-xl text-brand-deep">{presentText(locale, dataset.label)} {L("趨勢", "trend")}</h2>
          <div className="grid w-full grid-cols-2 gap-2 sm:w-64">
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
        <p className="mt-3 min-h-5 text-right text-xs text-brand-deep">
          {active ? `${bucketLabel(active.date, effectiveGrain, en)}: ${active.value}` : L("移到圖表上查看數值", "Hover the chart to see values")}
        </p>
        <div ref={chartRef} className="mt-1">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={L(`${dataset.label}趨勢圖`, `${presentText(locale, dataset.label)} trend`)} onMouseLeave={() => setHover(null)}>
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
            {chart === "bar" ? (
              series.map((p, i) => {
                const width = Math.max(1, Math.min(step * 0.7, 36));
                return (
                  <rect
                    key={p.date}
                    x={x(i) - width / 2}
                    y={y(p.value)}
                    width={width}
                    height={(p.value / max) * plotH}
                    rx={Math.min(3, width / 3)}
                    fill="#314d45"
                  />
                );
              })
            ) : (
              <g>
                <polyline fill="none" stroke="#314d45" strokeWidth="2.5" strokeLinejoin="round" points={series.map((p, i) => `${x(i)},${y(p.value)}`).join(" ")} />
                {series.map((p, i) =>
                  p.value > 0 || series.length <= 31 ? (
                    <circle key={p.date} cx={x(i)} cy={y(p.value)} r={hover === i ? 5 : 3} fill="#314d45" />
                  ) : null,
                )}
              </g>
            )}
            {series.map((p, i) => (
              <g key={p.date}>
                {i % labelEvery === 0 ? (
                  <text x={x(i)} y={H - 8} textAnchor="middle" fontSize="11" fill="#5d6d66">
                    {bucketLabel(p.date, effectiveGrain, en)}
                  </text>
                ) : null}
                <rect x={pad.l + step * i} y={pad.t} width={step} height={plotH} fill="transparent" onMouseEnter={() => setHover(i)} onClick={() => setHover(i)}>
                  <title>{`${bucketLabel(p.date, effectiveGrain, en)}: ${p.value}`}</title>
                </rect>
              </g>
            ))}
          </svg>
        </div>
        {effectiveGrain !== grain ? (
          <p className="mt-2 text-xs text-brand-muted">{L(`期間較長，已自動改用${effectiveGrain === "week" ? "每週" : "每月"}顯示。`, `The range is long, so the chart is grouped by ${effectiveGrain === "week" ? "week" : "month"}.`)}</p>
        ) : null}
        {!records.length ? <p className="mt-2 text-sm text-brand-muted">{L("這個條件下沒有資料。", "No records match these filters.")}</p> : null}
      </section>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <section className={panel}>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="font-serif text-xl text-brand-deep">{L("分類比較長條圖", "Category comparison")}</h2>
            <div className="w-36">
              <Field label={L("分組方式", "Group by")}>
                <select value={activeDimension} onChange={(e) => setDimension(e.target.value as Dimension)} className={selectClass}>
                  {dimensions.map((d) => (
                    <option key={d.key} value={d.key}>
                      {d.label}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          </div>
          <div className="mt-4 flex h-48 items-end gap-2" role="img" aria-label={L("分類比較長條圖", "Category comparison")}>
            {breakdown.slice(0, 8).map((item) => (
              <button
                key={item.value}
                type="button"
                className="flex min-w-0 flex-1 flex-col items-center justify-end gap-1"
                onClick={() => {
                  if (activeDimension === "category") setCategory(item.value);
                  if (activeDimension === "school") setSchool(item.value);
                  if (activeDimension === "status") setStatus(item.value);
                }}
              >
                <span className="text-xs text-brand-deep">{item.count}</span>
                <span
                  className="w-full max-w-10 bg-brand-deep"
                  style={{ height: `${Math.max(8, (item.count / breakdown[0].count) * 140)}px` }}
                />
                <span className="w-full truncate text-center text-[11px] text-brand-muted">{item.label}</span>
              </button>
            ))}
            {!breakdown.length ? <p className="text-sm text-brand-muted">{L("沒有可統計的資料。", "No data to compare.")}</p> : null}
          </div>
          {breakdown.length ? <p className="mt-4 text-xs text-brand-muted">{L("點選項目可直接篩選。", "Select an item to filter.")}</p> : null}
        </section>

        <section className={panel}>
          <h2 className="font-serif text-xl text-brand-deep">{L("狀態分布圓餅圖", "Status breakdown")}</h2>
          <div className="mt-4 flex flex-wrap items-center gap-5">
            <svg viewBox="0 0 42 42" className="h-36 w-36 shrink-0 -rotate-90" role="img" aria-label={L("狀態分布", "Status breakdown")}>
              <circle cx="21" cy="21" r="15.915" fill="none" stroke="#e7e0d2" strokeWidth="6" />
              {statusCounts.map((item, index) => {
                const portion = (item.count / records.length) * 100;
                const before = statusCounts.slice(0, index).reduce((sum, s) => sum + s.count, 0);
                return (
                  <circle
                    key={item.value}
                    cx="21"
                    cy="21"
                    r="15.915"
                    fill="none"
                    stroke={COLORS[index % COLORS.length]}
                    strokeWidth="6"
                    strokeDasharray={`${portion} ${100 - portion}`}
                    strokeDashoffset={-(before / records.length) * 100}
                  />
                );
              })}
            </svg>
            <ul className="min-w-[8rem] flex-1 space-y-2 text-sm text-brand-deep">
              {statusCounts.map((item, index) => (
                <li key={item.value} className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-sm" style={{ background: COLORS[index % COLORS.length] }} />
                  <span className="flex-1">{item.label}</span>
                  <span className="text-brand-muted">{item.count}</span>
                </li>
              ))}
              {!statusCounts.length ? <li className="text-brand-muted">{L("沒有資料", "No data")}</li> : null}
            </ul>
          </div>
          <Link href={dataset.href} className="mt-5 inline-block text-sm text-brand-teal hover:underline">
            {L(`前往管理${dataset.label}`, `Manage ${presentText(locale, dataset.label)}`)} →
          </Link>
        </section>
      </div>

      <section className={`${panel} overflow-x-auto`}>
        <h2 className="font-serif text-xl text-brand-deep">{L("各項資料總覽", "Dataset overview")}</h2>
        <table className="mt-3 w-full min-w-[32rem] text-left text-sm">
          <thead className="border-b border-brand-deep/15 text-brand-muted">
            <tr>
              {[L("資料", "Dataset"), L("期間新增", "In period"), L("待處理", "Pending"), L("已完成", "Done"), L("累計", "Total")].map((head) => (
                <th key={head} className="py-2 pr-3 font-medium">
                  {head}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {summary.map((row) => (
              <tr key={row.key} className={`border-b border-brand-deep/8 ${row.key === dataset.key ? "bg-brand-sage/15" : ""}`}>
                <td className="py-2.5 pr-3">
                  <button type="button" onClick={() => chooseDataset(row.key)} className="text-brand-deep hover:underline">
                    {row.label}
                  </button>
                </td>
                <td className="py-2.5 pr-3">{row.total}</td>
                <td className="py-2.5 pr-3">{row.pending}</td>
                <td className="py-2.5 pr-3">{row.done}</td>
                <td className="py-2.5">{row.all}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
