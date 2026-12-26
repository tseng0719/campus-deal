export type DateRange = {
  from: string;
  to: string;
  fromIso: string;
  toIso: string;
};

function taipeiToday() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Taipei" });
}

function shiftDays(isoDate: string, days: number) {
  const date = new Date(`${isoDate}T00:00:00+08:00`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toLocaleDateString("en-CA", { timeZone: "Asia/Taipei" });
}

export function parseDateRange(from?: string, to?: string): DateRange {
  const today = taipeiToday();
  const end = /^\d{4}-\d{2}-\d{2}$/.test(to ?? "") ? (to as string) : today;
  const start = /^\d{4}-\d{2}-\d{2}$/.test(from ?? "") ? (from as string) : shiftDays(end, -29);
  const ordered = start <= end ? { from: start, to: end } : { from: end, to: start };
  return {
    ...ordered,
    fromIso: `${ordered.from}T00:00:00+08:00`,
    toIso: `${ordered.to}T23:59:59.999+08:00`,
  };
}

export function eachDate(from: string, to: string) {
  const dates: string[] = [];
  let cursor = from;
  while (cursor <= to) {
    dates.push(cursor);
    cursor = shiftDays(cursor, 1);
    if (dates.length > 366) break;
  }
  return dates;
}

export function toCsv(rows: Array<Array<string | number | null | undefined>>) {
  return rows
    .map((row) =>
      row
        .map((cell) => {
          const value = cell == null ? "" : String(cell);
          return `"${value.replace(/"/g, '""')}"`;
        })
        .join(","),
    )
    .join("\r\n");
}
