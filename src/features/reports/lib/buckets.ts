import {
  differenceInCalendarDays,
  eachDayOfInterval,
  eachMonthOfInterval,
  eachWeekOfInterval,
  format,
  parseISO,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import type { SeriesPoint } from "@/types/dashboard";
import type { GroupBy } from "@/types/report";

export interface Bucket {
  key: string;
  label: string;
}

/** Day for a month or less, week for up to about four months, month beyond that. */
export function autoGroup(from: string, to: string): GroupBy {
  const days = differenceInCalendarDays(parseISO(to), parseISO(from)) + 1;
  return days <= 31 ? "day" : days <= 120 ? "week" : "month";
}

/** Every period in the range, so empty periods show as zero instead of disappearing. Weeks start on Monday. */
export function buildBuckets(from: string, to: string, groupBy: GroupBy): Bucket[] {
  const start = parseISO(from);
  const end = parseISO(to);
  if (end < start) return [];
  if (groupBy === "day") {
    return eachDayOfInterval({ start, end }).map((d) => ({ key: format(d, "yyyy-MM-dd"), label: format(d, "MMM d") }));
  }
  if (groupBy === "week") {
    return eachWeekOfInterval({ start, end }, { weekStartsOn: 1 }).map((d) => ({
      key: format(d, "yyyy-MM-dd"),
      label: format(d, "MMM d"),
    }));
  }
  return eachMonthOfInterval({ start, end }).map((d) => ({ key: format(d, "yyyy-MM"), label: format(d, "MMM yyyy") }));
}

export function bucketKey(day: string, groupBy: GroupBy): string {
  const d = parseISO(day);
  if (groupBy === "day") return day;
  if (groupBy === "week") return format(startOfWeek(d, { weekStartsOn: 1 }), "yyyy-MM-dd");
  return format(startOfMonth(d), "yyyy-MM");
}

export function fillSeries(
  buckets: Bucket[],
  groupBy: GroupBy,
  items: { day: string; revenue: number; bookings: number }[],
): SeriesPoint[] {
  const totals = new Map(buckets.map((b) => [b.key, { revenue: 0, bookings: 0 }]));
  for (const item of items) {
    const total = totals.get(bucketKey(item.day, groupBy));
    if (total) {
      total.revenue += item.revenue;
      total.bookings += item.bookings;
    }
  }
  return buckets.map((b) => ({ label: b.label, ...totals.get(b.key)! }));
}