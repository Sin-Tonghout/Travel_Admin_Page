import { format } from "date-fns";
import { snapshotBookings } from "@/features/bookings/services/bookingService";
import { couponBlocker, coupons, findCoupon, statusOf } from "@/features/promotions/lib/coupons";
import { tours } from "@/mocks/tours";
import { ApiError } from "@/services/api-error";
import type {
  AppliedCoupon,
  Coupon,
  CouponDetail,
  CouponFilters,
  CouponInput,
  CouponListItem,
  CouponSummary,
} from "@/types/promotion";

// Mock "database": usage is derived from bookings, so it can never disagree with them.
// Phase 10 replaces these functions with API calls.
const delay = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms));
const clone = <T>(value: T): T => structuredClone(value);
const today = () => format(new Date(), "yyyy-MM-dd");
const DATE = /^\d{4}-\d{2}-\d{2}$/;

function usageMap() {
  const map = new Map<string, { count: number; given: number }>();
  for (const b of snapshotBookings()) {
    if (!b.couponCode || b.status === "cancelled") continue;
    const entry = map.get(b.couponCode) ?? { count: 0, given: 0 };
    entry.count += 1;
    entry.given += b.discount ?? 0;
    map.set(b.couponCode, entry);
  }
  return map;
}

function withStats(c: Coupon, map = usageMap()): CouponListItem {
  const u = map.get(c.code) ?? { count: 0, given: 0 };
  return { ...clone(c), usedCount: u.count, discountGiven: u.given, status: statusOf(c, u.count, today()) };
}

function find(id: string): Coupon {
  const coupon = coupons.find((c) => c.id === id);
  if (!coupon) throw new ApiError(404, `Coupon ${id} was not found.`);
  return coupon;
}

const toApplied = (c: Coupon): AppliedCoupon => ({
  code: c.code,
  description: c.description,
  type: c.type,
  value: c.value,
  minSpend: c.minSpend,
  tourIds: [...c.tourIds],
});

function validate(input: CouponInput, usedCount: number, existing?: Coupon): string {
  const code = input.code.trim().toUpperCase();
  if (!/^[A-Z0-9-]{3,20}$/.test(code)) throw new ApiError(422, "Use 3 to 20 letters, numbers or dashes for the code.");
  if (coupons.some((c) => c.id !== existing?.id && c.code === code)) {
    throw new ApiError(409, "A coupon with this code already exists.");
  }
  if (existing && code !== existing.code && usedCount > 0) {
    throw new ApiError(409, "The code can't change after the coupon has been used.");
  }
  if (input.description.trim().length < 3) throw new ApiError(422, "Add a short description.");
  if (!Number.isInteger(input.value) || input.value < 1) {
    throw new ApiError(422, "The discount must be a whole number of at least 1.");
  }
  if (input.type === "percent" && input.value > 100) throw new ApiError(422, "A percentage can't be more than 100.");
  if (!Number.isInteger(input.minSpend) || input.minSpend < 0) {
    throw new ApiError(422, "The minimum spend must be 0 or more.");
  }
  if (!DATE.test(input.startsAt) || !DATE.test(input.endsAt)) throw new ApiError(422, "Enter valid start and end dates.");
  if (input.endsAt < input.startsAt) throw new ApiError(422, "The end date can't be before the start date.");
  if (input.usageLimit !== null) {
    if (!Number.isInteger(input.usageLimit) || input.usageLimit < 1) {
      throw new ApiError(422, "The usage limit must be a whole number of at least 1, or empty for unlimited.");
    }
    if (input.usageLimit < usedCount) {
      throw new ApiError(422, `This coupon has already been used ${usedCount} times, so the limit can't be lower.`);
    }
  }
  if (input.tourIds.some((id) => !tours.some((t) => t.id === id))) throw new ApiError(422, "Choose valid tours.");
  return code;
}

export async function listPromotionTours(): Promise<{ id: string; name: string }[]> {
  await delay(200);
  return tours.map((t) => ({ id: t.id, name: t.name })).sort((a, b) => a.name.localeCompare(b.name));
}

export async function listCoupons(filters: CouponFilters = {}): Promise<CouponListItem[]> {
  await delay();
  const map = usageMap();
  return coupons
    .map((c) => withStats(c, map))
    .filter((c) => !filters.status || c.status === filters.status)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getCouponSummary(): Promise<CouponSummary> {
  await delay();
  const map = usageMap();
  const items = coupons.map((c) => withStats(c, map));
  return {
    total: items.length,
    active: items.filter((c) => c.status === "active").length,
    redemptions: items.reduce((sum, c) => sum + c.usedCount, 0),
    discountGiven: items.reduce((sum, c) => sum + c.discountGiven, 0),
  };
}

export async function getCoupon(id: string): Promise<CouponDetail> {
  await delay();
  const coupon = find(id);
  const usage = snapshotBookings()
    .filter((b) => b.couponCode === coupon.code)
    .map((b) => ({
      bookingId: b.id,
      customer: b.customer,
      at: b.createdAt,
      discount: b.discount ?? 0,
      bookingStatus: b.status,
    }))
    .sort((a, b) => b.at.localeCompare(a.at));
  return { ...withStats(coupon), usage };
}

export async function createCoupon(input: CouponInput): Promise<Coupon> {
  await delay();
  const code = validate(input, 0);
  const nextNumber = Math.max(0, ...coupons.map((c) => Number(c.id.replace("c", "")) || 0)) + 1;
  const now = new Date().toISOString();
  const coupon: Coupon = {
    ...clone(input),
    code,
    description: input.description.trim(),
    id: `c${nextNumber}`,
    createdAt: now,
    updatedAt: now,
  };
  coupons.push(coupon);
  return clone(coupon);
}

export async function updateCoupon(id: string, input: CouponInput): Promise<Coupon> {
  await delay();
  const existing = find(id);
  const code = validate(input, withStats(existing).usedCount, existing);
  Object.assign(existing, clone(input), {
    code,
    description: input.description.trim(),
    updatedAt: new Date().toISOString(),
  });
  return clone(existing);
}

export async function setCouponPaused(id: string, paused: boolean): Promise<Coupon> {
  await delay();
  const coupon = find(id);
  coupon.paused = paused;
  coupon.updatedAt = new Date().toISOString();
  return clone(coupon);
}

export async function deleteCoupon(id: string): Promise<void> {
  await delay();
  const coupon = find(id);
  const used = snapshotBookings().filter((b) => b.couponCode === coupon.code).length;
  if (used > 0) {
    throw new ApiError(409, `This coupon appears on ${used} ${used === 1 ? "booking" : "bookings"}. Pause it instead of deleting it.`);
  }
  coupons.splice(coupons.indexOf(coupon), 1);
}

/** Finds a coupon's definition without judging it. Used when editing a booking that already has one. */
export async function lookupCoupon(code: string): Promise<AppliedCoupon | null> {
  await delay(150);
  const coupon = findCoupon(code);
  return coupon ? toApplied(coupon) : null;
}

/** Checks a coupon for an order. Throws a readable error when it can't be used. */
export async function checkCoupon(
  code: string,
  ctx: { tourId: string; subtotal: number; bookingId?: string },
): Promise<AppliedCoupon> {
  await delay(250);
  const coupon = findCoupon(code);
  const usedCount = coupon
    ? snapshotBookings().filter(
        (b) => b.couponCode === coupon.code && b.status !== "cancelled" && b.id !== ctx.bookingId,
      ).length
    : 0;
  const blocker = couponBlocker(coupon, { tourId: ctx.tourId, subtotal: ctx.subtotal, today: today(), usedCount });
  if (blocker) throw new ApiError(422, blocker);
  return toApplied(coupon!);
}