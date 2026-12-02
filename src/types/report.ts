import type { BookingStatus } from "./booking";
import type { Kpi, SeriesPoint } from "./dashboard";
import type { PaymentMethod, PaymentStatus } from "./payment";

export type ReportTab = "sales" | "bookings" | "customers";

export type GroupBy = "day" | "week" | "month";

export interface ReportFilters {
  /** yyyy-MM-dd, inclusive. */
  from: string;
  to: string;
  tourId?: string;
  groupBy: GroupBy;
}

/** A row in a ranking. `value` decides the order and the bar length; `count` is a second figure to show. */
export interface RankedItem {
  id: string;
  label: string;
  value: number;
  count: number;
}

export interface SalesRow {
  paymentId: string;
  bookingId: string;
  /** yyyy-MM-dd */
  date: string;
  customer: string;
  email: string;
  tour: string;
  destination: string;
  method: PaymentMethod;
  status: PaymentStatus;
  amount: number;
  refunded: number;
  discount: number;
  net: number;
}

export interface SalesReport {
  kpis: Record<"netRevenue" | "paidCount" | "averageOrder" | "discounts" | "refunded" | "outstanding", Kpi>;
  /** `revenue` is net revenue and `bookings` is the number of paid bookings in each period. */
  series: SeriesPoint[];
  /** Ranked by net revenue; `count` is paid bookings. */
  byTour: RankedItem[];
  byDestination: RankedItem[];
  byMethod: RankedItem[];
  rows: SalesRow[];
}

export interface BookingRow {
  bookingId: string;
  created: string;
  travelDate: string;
  customer: string;
  email: string;
  tour: string;
  destination: string;
  adults: number;
  children: number;
  status: BookingStatus;
  payment: PaymentStatus;
  total: number;
  coupon: string;
  discount: number;
  leadDays: number;
}

export interface BookingsReport {
  kpis: Record<"total" | "cancelled" | "cancellationRate" | "travelers" | "leadDays", Kpi>;
  /** `bookings` is the number of bookings made in each period. `revenue` is always 0 here. */
  series: SeriesPoint[];
  byStatus: RankedItem[];
  /** Ranked by bookings; `count` is travelers. */
  byTour: RankedItem[];
  rows: BookingRow[];
}

export interface CustomerRow {
  name: string;
  email: string;
  bookings: number;
  /** Net of refunds, paid bookings only. */
  spend: number;
  firstBooking: string;
  lastBooking: string;
  segment: "new" | "returning";
}

export interface CustomersReport {
  kpis: Record<"active" | "newCustomers" | "returning" | "averageSpend", Kpi>;
  bySegment: RankedItem[];
  topCustomers: CustomerRow[];
  rows: CustomerRow[];
}