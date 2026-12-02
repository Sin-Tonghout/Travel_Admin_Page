import { differenceInCalendarDays, format, parseISO, subDays } from "date-fns";
import { bookingStatuses, bookingStatusLabels } from "@/features/bookings/lib/workflow";
import { snapshotBookings } from "@/features/bookings/services/bookingService";
import { methodLabels } from "@/features/payments/lib/methods";
import { snapshotPayments } from "@/features/payments/services/paymentService";
import { buildBuckets, fillSeries } from "@/features/reports/lib/buckets";
import { tours } from "@/mocks/tours";
import type { BookingRecord } from "@/types/booking";
import type { Kpi } from "@/types/dashboard";
import type { PaymentRecord } from "@/types/payment";
import type {
  BookingRow,
  BookingsReport,
  CustomerRow,
  CustomersReport,
  RankedItem,
  ReportFilters,
  SalesReport,
  SalesRow,
} from "@/types/report";

// Mock "database": every report is computed from bookings joined with their payments,
// so the numbers always match the rest of the admin. Phase 10 replaces this with API calls.
const delay = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms));
const dayOf = (iso: string) => format(parseISO(iso), "yyyy-MM-dd");
const round1 = (n: number) => Math.round(n * 10) / 10;
const round2 = (n: number) => Math.round(n * 100) / 100;
const sum = <T,>(list: T[], pick: (item: T) => number) => list.reduce((total, item) => total + pick(item), 0);
const net = (p: PaymentRecord) => p.amount - p.refundedAmount;
const travelersOf = (b: BookingRecord) => b.adults + b.children;
const within = (day: string, f: Pick<ReportFilters, "from" | "to">) => day >= f.from && day <= f.to;

interface Row {
  b: BookingRecord;
  p: PaymentRecord;
}

function loadRows(tourId?: string): Row[] {
  const payments = new Map(snapshotPayments().map((p) => [p.bookingId, p]));
  const rows: Row[] = [];
  for (const b of snapshotBookings()) {
    if (tourId && b.tourId !== tourId) continue;
    const p = payments.get(b.id);
    if (p) rows.push({ b, p });
  }
  return rows;
}

/** The period of the same length that ends the day before this one starts. */
function previousOf(f: ReportFilters): ReportFilters {
  const days = differenceInCalendarDays(parseISO(f.to), parseISO(f.from)) + 1;
  const to = subDays(parseISO(f.from), 1);
  return { ...f, from: format(subDays(to, days - 1), "yyyy-MM-dd"), to: format(to, "yyyy-MM-dd") };
}

function pair<K extends string>(current: Record<K, number>, previous: Record<K, number>): Record<K, Kpi> {
  const out = {} as Record<K, Kpi>;
  (Object.keys(current) as K[]).forEach((key) => {
    out[key] = { value: current[key], previous: previous[key] };
  });
  return out;
}

function bump(map: Map<string, RankedItem>, id: string, label: string, count: number, value: number) {
  const item = map.get(id) ?? { id, label, count: 0, value: 0 };
  item.count += count;
  item.value += value;
  map.set(id, item);
}

const top = (map: Map<string, RankedItem>, limit = 8) =>
  [...map.values()].sort((a, b) => b.value - a.value).slice(0, limit);

export async function listReportTours(): Promise<{ id: string; name: string }[]> {
  await delay(200);
  return tours.map((t) => ({ id: t.id, name: t.name })).sort((a, b) => a.name.localeCompare(b.name));
}

// ── Sales (counted by payment date) ────────────────────────────────────────────

function salesCore(f: ReportFilters) {
  const inRange = loadRows(f.tourId).filter(({ p }) => within(dayOf(p.date), f));
  const paid = inRange.filter(({ p }) => p.status === "paid");
  const netRevenue = sum(paid, ({ p }) => net(p));
  const numbers = {
    netRevenue,
    paidCount: paid.length,
    averageOrder: paid.length ? round2(netRevenue / paid.length) : 0,
    discounts: sum(
      inRange.filter(({ b }) => b.status !== "cancelled"),
      ({ b }) => b.discount ?? 0,
    ),
    refunded: sum(inRange, ({ p }) => p.refundedAmount),
    outstanding: sum(
      inRange.filter(({ p, b }) => p.status === "pending" && b.status !== "cancelled"),
      ({ p }) => p.amount,
    ),
  };
  return { numbers, inRange, paid };
}

export async function getSalesReport(f: ReportFilters): Promise<SalesReport> {
  await delay();
  const current = salesCore(f);
  const previous = salesCore(previousOf(f));

  const series = fillSeries(
    buildBuckets(f.from, f.to, f.groupBy),
    f.groupBy,
    current.paid.map(({ p }) => ({ day: dayOf(p.date), revenue: net(p), bookings: 1 })),
  );

  const byTour = new Map<string, RankedItem>();
  const byDestination = new Map<string, RankedItem>();
  const byMethod = new Map<string, RankedItem>();
  for (const { b, p } of current.paid) {
    bump(byTour, b.tourId, b.tour, 1, net(p));
    bump(byDestination, b.destination, b.destination, 1, net(p));
    bump(byMethod, p.method, methodLabels[p.method], 1, net(p));
  }

  const rows: SalesRow[] = current.inRange
    .map(({ b, p }) => ({
      paymentId: p.id,
      bookingId: b.id,
      date: dayOf(p.date),
      customer: b.customer,
      email: b.customerEmail,
      tour: b.tour,
      destination: b.destination,
      method: p.method,
      status: p.status,
      amount: p.amount,
      refunded: p.refundedAmount,
      discount: b.discount ?? 0,
      net: p.status === "paid" ? net(p) : 0,
    }))
    .sort((a, b) => b.date.localeCompare(a.date));

  return {
    kpis: pair(current.numbers, previous.numbers),
    series,
    byTour: top(byTour),
    byDestination: top(byDestination),
    byMethod: top(byMethod),
    rows,
  };
}

// ── Bookings (counted by the day the booking was made) ─────────────────────────

function bookingsCore(f: ReportFilters) {
  const inRange = loadRows(f.tourId).filter(({ b }) => within(dayOf(b.createdAt), f));
  const active = inRange.filter(({ b }) => b.status !== "cancelled");
  const cancelled = inRange.length - active.length;
  const lead = (b: BookingRecord) => Math.max(0, differenceInCalendarDays(parseISO(b.date), parseISO(b.createdAt)));
  const numbers = {
    total: inRange.length,
    cancelled,
    cancellationRate: inRange.length ? round1((cancelled / inRange.length) * 100) : 0,
    travelers: sum(active, ({ b }) => travelersOf(b)),
    leadDays: active.length ? round1(sum(active, ({ b }) => lead(b)) / active.length) : 0,
  };
  return { numbers, inRange, lead };
}

export async function getBookingsReport(f: ReportFilters): Promise<BookingsReport> {
  await delay();
  const current = bookingsCore(f);
  const previous = bookingsCore(previousOf(f));

  const series = fillSeries(
    buildBuckets(f.from, f.to, f.groupBy),
    f.groupBy,
    current.inRange.map(({ b }) => ({ day: dayOf(b.createdAt), revenue: 0, bookings: 1 })),
  );

  const byStatus: RankedItem[] = bookingStatuses.map((status) => {
    const count = current.inRange.filter(({ b }) => b.status === status).length;
    return { id: status, label: bookingStatusLabels[status], count, value: count };
  });

  const byTour = new Map<string, RankedItem>();
  for (const { b } of current.inRange) {
    bump(byTour, b.tourId, b.tour, b.status === "cancelled" ? 0 : travelersOf(b), 1);
  }

  const rows: BookingRow[] = current.inRange
    .map(({ b }) => ({
      bookingId: b.id,
      created: dayOf(b.createdAt),
      travelDate: b.date,
      customer: b.customer,
      email: b.customerEmail,
      tour: b.tour,
      destination: b.destination,
      adults: b.adults,
      children: b.children,
      status: b.status,
      payment: b.payment,
      total: b.total,
      coupon: b.couponCode ?? "",
      discount: b.discount ?? 0,
      leadDays: current.lead(b),
    }))
    .sort((a, b) => b.created.localeCompare(a.created));

  return { kpis: pair(current.numbers, previous.numbers), series, byStatus, byTour: top(byTour), rows };
}

// ── Customers (active in the period) ───────────────────────────────────────────

function customersCore(f: ReportFilters) {
  const groups = new Map<string, Row[]>();
  for (const row of loadRows(f.tourId)) {
    const key = row.b.customerEmail.trim().toLowerCase();
    if (!key) continue; // bookings without an email can't be tied to a customer
    groups.set(key, [...(groups.get(key) ?? []), row]);
  }

  const customers: CustomerRow[] = [];
  for (const list of groups.values()) {
    const sorted = [...list].sort((a, b) => a.b.createdAt.localeCompare(b.b.createdAt));
    const inRange = sorted.filter(({ b }) => within(dayOf(b.createdAt), f));
    if (inRange.length === 0) continue;
    const latest = sorted[sorted.length - 1].b;
    const firstDay = dayOf(sorted[0].b.createdAt);
    customers.push({
      name: latest.customer,
      email: latest.customerEmail.trim(),
      bookings: inRange.length,
      spend: round2(
        sum(
          inRange.filter(({ p }) => p.status === "paid"),
          ({ p }) => net(p),
        ),
      ),
      firstBooking: firstDay,
      lastBooking: dayOf(inRange[inRange.length - 1].b.createdAt),
      segment: within(firstDay, f) ? "new" : "returning",
    });
  }

  const newCustomers = customers.filter((c) => c.segment === "new").length;
  const numbers = {
    active: customers.length,
    newCustomers,
    returning: customers.length - newCustomers,
    averageSpend: customers.length ? round2(sum(customers, (c) => c.spend) / customers.length) : 0,
  };
  return { numbers, customers };
}

export async function getCustomersReport(f: ReportFilters): Promise<CustomersReport> {
  await delay();
  const current = customersCore(f);
  const previous = customersCore(previousOf(f));

  const rows = [...current.customers].sort((a, b) => b.spend - a.spend || b.bookings - a.bookings);
  return {
    kpis: pair(current.numbers, previous.numbers),
    bySegment: [
      { id: "new", label: "New customers", count: current.numbers.newCustomers, value: current.numbers.newCustomers },
      { id: "returning", label: "Returning customers", count: current.numbers.returning, value: current.numbers.returning },
    ],
    topCustomers: rows.slice(0, 10),
    rows,
  };
}