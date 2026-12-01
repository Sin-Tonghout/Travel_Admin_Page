import type { BookingStatus } from "./booking";

export type DiscountType = "percent" | "fixed";

export type CouponStatus = "active" | "scheduled" | "expired" | "used_up" | "paused";

export interface Coupon {
  id: string;
  /** Uppercase, unique, e.g. WELCOME10. */
  code: string;
  description: string;
  type: DiscountType;
  /** Percent (1 to 100) or dollars, depending on `type`. */
  value: number;
  /** Smallest booking subtotal the coupon applies to. 0 means no minimum. */
  minSpend: number;
  /** yyyy-MM-dd, inclusive. */
  startsAt: string;
  endsAt: string;
  /** Maximum redemptions, or null for unlimited. */
  usageLimit: number | null;
  /** Empty means every tour. */
  tourIds: string[];
  paused: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CouponListItem extends Coupon {
  /** Derived from the dates, usage and paused flag. */
  status: CouponStatus;
  /** Redemptions by non-cancelled bookings. */
  usedCount: number;
  discountGiven: number;
}

export interface CouponUsage {
  bookingId: string;
  customer: string;
  /** ISO timestamp of the booking. */
  at: string;
  discount: number;
  bookingStatus: BookingStatus;
}

export interface CouponDetail extends CouponListItem {
  usage: CouponUsage[];
}

/** What the create and edit forms submit. */
export type CouponInput = Omit<Coupon, "id" | "createdAt" | "updatedAt">;

export interface CouponFilters {
  status?: CouponStatus;
}

export interface CouponSummary {
  total: number;
  active: number;
  redemptions: number;
  discountGiven: number;
}

/** What the booking form needs to show and apply a coupon. */
export type AppliedCoupon = Pick<Coupon, "code" | "description" | "type" | "value" | "minSpend" | "tourIds">;