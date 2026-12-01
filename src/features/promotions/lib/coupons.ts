import { addDays, format } from "date-fns";
import type { Coupon, CouponStatus } from "@/types/promotion";

const day = (offset: number) => format(addDays(new Date(), offset), "yyyy-MM-dd");
const stamp = (offset: number) => addDays(new Date(), offset).toISOString();

// Mock "database". The seed spans every status so the list has something to show.
// Phase 10 replaces this with API calls.
export const coupons: Coupon[] = [
  { id: "c1", code: "WELCOME10", description: "10% off for first-time travelers", type: "percent", value: 10, minSpend: 100, startsAt: day(-60), endsAt: day(120), usageLimit: 200, tourIds: [], paused: false, createdAt: stamp(-60), updatedAt: stamp(-60) },
  { id: "c2", code: "SAVE25", description: "$25 off bookings over $200", type: "fixed", value: 25, minSpend: 200, startsAt: day(-30), endsAt: day(60), usageLimit: null, tourIds: [], paused: false, createdAt: stamp(-30), updatedAt: stamp(-30) },
  { id: "c3", code: "SUMMER15", description: "Summer sale, 15% off", type: "percent", value: 15, minSpend: 0, startsAt: day(-120), endsAt: day(-20), usageLimit: 100, tourIds: [], paused: false, createdAt: stamp(-120), updatedAt: stamp(-20) },
  { id: "c4", code: "FLASH20", description: "Flash sale, 20% off", type: "percent", value: 20, minSpend: 150, startsAt: day(7), endsAt: day(14), usageLimit: 50, tourIds: [], paused: false, createdAt: stamp(-2), updatedAt: stamp(-2) },
  { id: "c5", code: "VIP50", description: "$50 off for VIP customers", type: "fixed", value: 50, minSpend: 300, startsAt: day(-90), endsAt: day(180), usageLimit: 20, tourIds: [], paused: true, createdAt: stamp(-90), updatedAt: stamp(-10) },
  { id: "c6", code: "LASTCALL", description: "5% off, only two available", type: "percent", value: 5, minSpend: 0, startsAt: day(-10), endsAt: day(30), usageLimit: 2, tourIds: [], paused: false, createdAt: stamp(-10), updatedAt: stamp(-10) },
];

export const findCoupon = (code: string): Coupon | undefined => {
  const wanted = code.trim().toUpperCase();
  return coupons.find((c) => c.code === wanted);
};

export function statusOf(c: Coupon, usedCount: number, today: string): CouponStatus {
  if (c.endsAt < today) return "expired";
  if (c.usageLimit !== null && usedCount >= c.usageLimit) return "used_up";
  if (c.paused) return "paused";
  if (c.startsAt > today) return "scheduled";
  return "active";
}

export function calcDiscount(c: Pick<Coupon, "type" | "value">, subtotal: number): number {
  const raw = c.type === "percent" ? Math.round((subtotal * c.value) / 100) : c.value;
  return Math.max(0, Math.min(raw, subtotal));
}

/** Rules that depend only on the order itself. Returns why the coupon doesn't fit, or null. */
export function couponAppliesTo(
  c: Pick<Coupon, "minSpend" | "tourIds">,
  tourId: string,
  subtotal: number,
): string | null {
  if (c.tourIds.length > 0 && !c.tourIds.includes(tourId)) return "This coupon doesn't apply to the selected tour.";
  if (subtotal < c.minSpend) return `Spend at least $${c.minSpend} to use this coupon.`;
  return null;
}

interface BlockerContext {
  tourId: string;
  subtotal: number;
  /** yyyy-MM-dd */
  today: string;
  /** Redemptions by other, non-cancelled bookings. */
  usedCount: number;
  /** An existing booking keeping the coupon it already used: skip the checks on dates, usage and pause. */
  honorExisting?: boolean;
}

export function couponBlocker(coupon: Coupon | undefined, ctx: BlockerContext): string | null {
  if (!coupon) return "That coupon code doesn't exist.";
  if (!ctx.honorExisting) {
    if (coupon.paused) return "This coupon is paused.";
    if (coupon.startsAt > ctx.today) return `This coupon starts on ${coupon.startsAt}.`;
    if (coupon.endsAt < ctx.today) return "This coupon has expired.";
    if (coupon.usageLimit !== null && ctx.usedCount >= coupon.usageLimit) return "This coupon has been fully redeemed.";
  }
  return couponAppliesTo(coupon, ctx.tourId, ctx.subtotal);
}