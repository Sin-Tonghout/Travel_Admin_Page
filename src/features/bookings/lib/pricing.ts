import { tours } from "@/mocks/tours";
import type { BookingRecord } from "@/types/booking";
import type { Tour } from "@/types/tour";

export const CHILD_PRICE_RATE = 0.7;

export interface PriceLine {
  label: string;
  quantity: number;
  unitPrice: number;
  amount: number;
}

export interface PriceDiscount {
  code: string;
  amount: number;
}

export interface PriceSummary {
  lines: PriceLine[];
  /** What the customer pays: the line total minus the discount, if any. */
  total: number;
  discount?: PriceDiscount;
}

export function calculatePrice(tour: Pick<Tour, "price">, adults: number, children: number): PriceSummary {
  const lines: PriceLine[] = [];
  const childUnit = Math.round(tour.price * CHILD_PRICE_RATE);

  if (adults > 0) {
    lines.push({ label: "Adults", quantity: adults, unitPrice: tour.price, amount: adults * tour.price });
  }
  if (children > 0) {
    lines.push({ label: "Children (30% off)", quantity: children, unitPrice: childUnit, amount: children * childUnit });
  }
  return { lines, total: lines.reduce((sum, l) => sum + l.amount, 0) };
}

/** Takes a coupon discount off a summary. The discount can never exceed the total. */
export function applyDiscount(summary: PriceSummary, discount: PriceDiscount): PriceSummary {
  const amount = Math.max(0, Math.min(discount.amount, summary.total));
  return { ...summary, discount: { ...discount, amount }, total: summary.total - amount };
}

/** Price lines for a saved booking. Falls back to a single line if the tour no longer exists. */
export function priceForBooking(
  booking: Pick<BookingRecord, "tourId" | "adults" | "children" | "total" | "couponCode" | "discount">,
): PriceSummary {
  const tour = tours.find((t) => t.id === booking.tourId);
  if (!tour) {
    return {
      lines: [{ label: "Booking total", quantity: 1, unitPrice: booking.total, amount: booking.total }],
      total: booking.total,
    };
  }
  const base = calculatePrice(tour, booking.adults, booking.children);
  return booking.discount && booking.discount > 0
    ? applyDiscount(base, { code: booking.couponCode ?? "Discount", amount: booking.discount })
    : base;
}