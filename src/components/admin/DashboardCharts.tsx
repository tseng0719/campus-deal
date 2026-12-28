"use client";

import { useLocale } from "@/lib/i18n/LocaleProvider";
import { presentText } from "@/lib/i18n/to-english";
import type { DailyCount, NamedCount } from "@/lib/admin-dashboard";

const COLORS = ["#1f4d45", "#c4784a", "#d7a15c", "#7aa38a", "#8c4a3a", "#4f6f8f", "#b08968", "#5c6b4a"];

export function DashboardCharts({
  bar,
  pie,
  line,
  barTitle,
  pieTitle,
  lineTitle,
}: {
  bar: NamedCount[];
  pie: NamedCount[];
  line: DailyCount[];
  barTitle: string;
  pieTitle: string;
  lineTitle: string;
}) {
  const { locale } = useLocale();
  const en = locale === "en";
  const maxBar = Math.max(1, ...bar.map((item) => item.value));
  const pieTotal = pie.reduce((sum, item) => sum + item.value, 0);
  const maxLine = Math.max(1, ...line.map((item) => item.value));
  const linePoints = line
    .map((item, index) => {
      const x = line.length <= 1 ? 0 : (index / (line.length - 1)) * 100;
      const y = 100 - (item.value / maxLine) * 100;
      return `${x},${y}`;
    })
    .join(" ");

  let pieOffset = 0;
  const pieSlices = pie.map((item, index) => {
    const portion = pieTotal ? item.value / pieTotal : 0;
    const start = pieOffset;
    pieOffset += portion;
    return { ...item, start, portion, color: COLORS[index % COLORS.length] };
  });

  return (
    <div className="mt-10 grid gap-8 lg:grid-cols-3">
      <section className="border-t border-brand-deep/15 pt-4">
        <h2 className="font-serif text-xl text-brand-deep">{presentText(locale, barTitle)}</h2>
        <div className="mt-4 space-y-3">
          {bar.length ? (
            bar.map((item) => (
              <div key={item.name}>
                <div className="mb-1 flex justify-between text-xs text-brand-deep/70">
                  <span>{presentText(locale, item.name)}</span>
                  <span>{item.value}</span>
                </div>
                <div className="h-3 bg-brand-deep/10">
                  <div
                    className="h-3 bg-brand-deep"
                    style={{ width: `${(item.value / maxBar) * 100}%` }}
                  />
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-brand-deep/55">{en ? "No category data in this range." : "這個區間沒有分類資料。"}</p>
          )}
        </div>
      </section>

      <section className="border-t border-brand-deep/15 pt-4">
        <h2 className="font-serif text-xl text-brand-deep">{presentText(locale, pieTitle)}</h2>
        <div className="mt-4 flex items-center gap-4">
          <svg viewBox="0 0 42 42" className="h-36 w-36 -rotate-90">
            <circle cx="21" cy="21" r="15.915" fill="none" stroke="#e7e0d2" strokeWidth="6" />
            {pieSlices.map((slice) => (
              <circle
                key={slice.name}
                cx="21"
                cy="21"
                r="15.915"
                fill="none"
                stroke={slice.color}
                strokeWidth="6"
                strokeDasharray={`${slice.portion * 100} ${100 - slice.portion * 100}`}
                strokeDashoffset={-slice.start * 100}
              />
            ))}
          </svg>
          <ul className="space-y-1 text-xs text-brand-deep/75">
            {pieSlices.map((slice) => (
              <li key={slice.name} className="flex items-center gap-2">
                <span className="h-2.5 w-2.5" style={{ background: slice.color }} />
                {presentText(locale, slice.name)} · {slice.value}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-brand-deep/15 pt-4">
        <h2 className="font-serif text-xl text-brand-deep">{presentText(locale, lineTitle)}</h2>
        <svg viewBox="0 0 100 100" className="mt-4 h-40 w-full overflow-visible">
          <polyline fill="none" stroke="#1f4d45" strokeWidth="1.8" points={linePoints || "0,100 100,100"} />
        </svg>
        <p className="mt-2 text-xs text-brand-deep/55">
          {en ? "Each point is one day in the selected range." : "每個點代表所選區間中的一天。"}
        </p>
      </section>
    </div>
  );
}
