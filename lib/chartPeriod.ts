export const periods = {
  all: "Semua waktu",
  day: "Per hari",
  week: "Per minggu",
  month: "Per bulan",
  year: "Per tahun",
  last7: "7 hari terakhir",
  last30: "30 hari terakhir",
};
export type Period = keyof typeof periods;
const jakarta = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Jakarta" });
const iso = (date: Date) => date.toISOString().slice(0, 10);
export function classRange(period: Period, offset: number, now = new Date()) {
  if (period === "all") return null;
  // Use UTC arithmetic on the calendar date in WIB, independent of device timezone.
  const start = new Date(jakarta.format(now) + "T00:00:00Z");
  const shift = (days: number) => start.setUTCDate(start.getUTCDate() + days);
  if (period === "day") shift(offset);
  if (period === "week") shift(7 * offset - ((start.getUTCDay() + 6) % 7));
  if (period === "month") start.setUTCMonth(start.getUTCMonth() + offset, 1);
  if (period === "year")
    start.setUTCFullYear(start.getUTCFullYear() + offset, 0, 1);
  if (period === "last7") shift(-6);
  if (period === "last30") shift(-29);
  const end = new Date(start);
  if (period === "year") end.setUTCMonth(11, 31);
  if (period === "month") end.setUTCMonth(end.getUTCMonth() + 1, 0);
  if (period === "week" || period === "last7")
    end.setUTCDate(end.getUTCDate() + 6);
  if (period === "last30") end.setUTCDate(end.getUTCDate() + 29);
  const fmt = new Intl.DateTimeFormat("id-ID", {
    timeZone: "UTC",
    year: "numeric",
    month:
      period === "year" ? undefined : period === "month" ? "long" : "short",
    day: period === "month" || period === "year" ? undefined : "numeric",
  });
  return { from: iso(start), to: iso(end), label: fmt.formatRange(start, end) };
}
