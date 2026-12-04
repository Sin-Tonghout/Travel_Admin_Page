import { addDays, addHours, format, parseISO } from "date-fns";
import { snapshotBookings } from "@/features/bookings/services/bookingService";
import { kindMeta } from "@/features/notifications/lib/meta";
import { coupons } from "@/features/promotions/lib/coupons";
import { snapshotReviews } from "@/features/reviews/services/reviewService";
import { canAccess } from "@/lib/permissions";
import type { Role } from "@/types/auth";
import type { AppNotification } from "@/types/notification";

// Mock "database": the feed is built from what already happened in the admin, so it never disagrees
// with the other pages. Phase 10 replaces this with API calls (or a real event stream).
const delay = (ms = 200) => new Promise((resolve) => setTimeout(resolve, ms));
const WINDOW_DAYS = 30;
const usd = (n: number) => (Number.isInteger(n) ? `$${n}` : `$${n.toFixed(2)}`);

export async function listNotifications(role: Role): Promise<AppNotification[]> {
  await delay();
  const now = new Date();
  const nowIso = now.toISOString();
  const earliest = addDays(now, -WINDOW_DAYS).toISOString();

  const list: AppNotification[] = [];
  const add = (n: AppNotification) => {
    if (n.at <= nowIso && n.at >= earliest) list.push(n);
  };

  const bookings = snapshotBookings();

  for (const b of bookings) {
    const bookingHref = `/admin/bookings/${b.id}`;
    const paymentHref = `/admin/payments/PAY-${b.id.replace("BK-", "")}`;

    for (const e of b.history) {
      if (e.type === "created") {
        add({
          id: `booking-created:${b.id}`,
          kind: "booking",
          title: "New booking",
          body: `${b.customer} booked ${b.tour} for ${format(parseISO(b.date), "MMM d")}.`,
          at: e.at,
          href: bookingHref,
        });
      } else if (e.type === "status" && e.title === "Booking cancelled") {
        add({
          id: `booking-cancelled:${b.id}`,
          kind: "booking",
          title: "Booking cancelled",
          body: `${b.customer} · ${b.tour}${e.detail ? ` · ${e.detail}` : ""}`,
          at: e.at,
          href: bookingHref,
        });
      } else if (e.type === "payment") {
        if (e.title === "Payment verified") {
          add({
            id: `payment-received:${b.id}`,
            kind: "payment",
            title: "Payment received",
            body: `${usd(b.total)} from ${b.customer} for ${b.id}.`,
            at: e.at,
            href: paymentHref,
          });
        } else if (e.title === "Payment refunded" || e.title === "Partial refund issued") {
          add({
            id: `payment-refund:${e.id}`,
            kind: "payment",
            title: "Refund issued",
            body: `${e.detail ?? "Refund"} · ${b.customer}`,
            at: e.at,
            href: paymentHref,
          });
        }
      }
    }

    if (b.payment === "failed") {
      add({
        id: `payment-failed:${b.id}`,
        kind: "payment",
        title: "Payment failed",
        body: `${b.customer}'s payment for ${b.id} didn't go through.`,
        at: addHours(parseISO(b.createdAt), 1).toISOString(),
        href: paymentHref,
      });
    }
  }

  for (const r of snapshotReviews()) {
    if (r.status !== "pending") continue;
    add({
      id: `review-pending:${r.id}`,
      kind: "review",
      title: "Review waiting for moderation",
      body: `${r.customer} left ${r.rating} ${r.rating === 1 ? "star" : "stars"}: ${r.title}`,
      at: r.createdAt,
      href: `/admin/reviews/${r.id}`,
    });
  }

  for (const c of coupons) {
    if (c.usageLimit === null) continue;
    const uses = bookings
      .filter((b) => b.couponCode === c.code && b.status !== "cancelled")
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    if (uses.length >= c.usageLimit) {
      add({
        id: `coupon-used-up:${c.id}`,
        kind: "promotion",
        title: "Coupon used up",
        body: `${c.code} reached its limit of ${c.usageLimit} uses.`,
        at: uses[c.usageLimit - 1].createdAt, // the moment the last use was taken
        href: `/admin/promotions/${c.id}`,
      });
    }
  }

  return list
    .filter((n) => canAccess(role, kindMeta[n.kind].module))
    .sort((a, b) => b.at.localeCompare(a.at));
}