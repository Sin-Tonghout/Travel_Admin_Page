import { addDays, addHours, parseISO } from "date-fns";
import { snapshotBookings } from "@/features/bookings/services/bookingService";
import { tours } from "@/mocks/tours";
import { ApiError } from "@/services/api-error";
import type { Rating, Review, ReviewFilters, ReviewStatus, ReviewSummary, TourRatingSummary } from "@/types/review";

// Mock "database". Reviews are seeded once from completed bookings and then edited in memory.
// Phase 10 replaces these functions with API calls.
const delay = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms));

function hash(value: string): number {
  let h = 5381;
  for (const char of value) h = ((h * 33) ^ char.charCodeAt(0)) >>> 0;
  return h;
}

const TEMPLATES: Record<Rating, { title: string; comment: string }[]> = {
  5: [
    { title: "An unforgettable day", comment: "Our guide was knowledgeable and the whole day ran smoothly. Highly recommended." },
    { title: "Worth every dollar", comment: "Everything was well organised, from the pickup to the last stop. We would book again." },
    { title: "Perfect from start to finish", comment: "Friendly team, great timing and beautiful places. The kids loved it too." },
  ],
  4: [
    { title: "Great tour, small hiccup", comment: "Loved the experience. The pickup was ten minutes late, but the guide made up for it." },
    { title: "Very good overall", comment: "Interesting stops and a good pace. Lunch could have had more choice." },
  ],
  3: [
    { title: "Decent but crowded", comment: "The sites were impressive, though the group was large and we felt rushed at times." },
    { title: "Okay for the price", comment: "Nothing went wrong, but it felt a bit generic compared to what we expected." },
  ],
  2: [
    { title: "Not what we expected", comment: "The itinerary on the website promised more time at each stop than we actually got." },
    { title: "Disappointing logistics", comment: "Long waits between stops and little information from the driver." },
  ],
  1: [
    { title: "Would not recommend", comment: "Our pickup never arrived and it took a long time to get an answer from the office." },
    { title: "Poor experience", comment: "The tour was cut short and nobody explained why. We expected a refund offer." },
  ],
};

const HIDDEN_REASONS = ["Contains personal information", "Off-topic or spam", "Abusive language"];
const REPLY = "Thank you for taking the time to share your feedback. We're glad to have had you with us.";

const clamp = (d: Date) => (d > new Date() ? new Date() : d);

function pickRating(seed: string): Rating {
  const r = hash(`rating-${seed}`) % 100;
  return r < 40 ? 5 : r < 70 ? 4 : r < 85 ? 3 : r < 93 ? 2 : 1;
}

function seedReviews(): Review[] {
  const list: Review[] = [];
  for (const b of snapshotBookings()) {
    if (b.status !== "completed") continue;
    if (hash(`include-${b.id}`) % 100 >= 80) continue;

    const rating = pickRating(b.id);
    const options = TEMPLATES[rating];
    const template = options[hash(`template-${b.id}`) % options.length];
    const s = hash(`status-${b.id}`) % 100;
    const status: ReviewStatus = s < 60 ? "approved" : s < 85 ? "pending" : "hidden";
    const created = clamp(addDays(parseISO(`${b.date}T10:00:00`), 1 + (hash(`day-${b.id}`) % 4)));

    const review: Review = {
      id: `RV-${b.id.replace("BK-", "")}`,
      bookingId: b.id,
      tourId: b.tourId,
      tour: b.tour,
      customer: b.customer,
      customerEmail: b.customerEmail,
      rating,
      title: template.title,
      comment: template.comment,
      createdAt: created.toISOString(),
      status,
    };

    if (status === "hidden") {
      review.hiddenReason = HIDDEN_REASONS[hash(`reason-${b.id}`) % HIDDEN_REASONS.length];
      review.moderatedAt = clamp(addHours(created, 6)).toISOString();
      review.moderatedBy = "Jordan Lee";
    }
    if (status === "approved") {
      review.moderatedAt = clamp(addHours(created, 6)).toISOString();
      review.moderatedBy = "Jordan Lee";
      if (hash(`reply-${b.id}`) % 100 < 40) {
        review.reply = { text: REPLY, at: clamp(addHours(created, 20)).toISOString(), actor: "Support team" };
      }
    }
    list.push(review);
  }
  return list;
}

let store: Review[] | null = null;
function reviews(): Review[] {
  if (!store) store = seedReviews();
  return store;
}

const clone = <T>(value: T): T => structuredClone(value);

function find(id: string): Review {
  const review = reviews().find((r) => r.id === id);
  if (!review) throw new ApiError(404, `Review ${id} was not found.`);
  return review;
}

export async function listReviewTours(): Promise<{ id: string; name: string }[]> {
  await delay(200);
  return tours.map((t) => ({ id: t.id, name: t.name })).sort((a, b) => a.name.localeCompare(b.name));
}

export async function listReviews(filters: ReviewFilters = {}): Promise<Review[]> {
  await delay();
  return clone(
    reviews()
      .filter((r) => !filters.status || r.status === filters.status)
      .filter((r) => !filters.tourId || r.tourId === filters.tourId)
      .filter((r) => !filters.rating || r.rating === filters.rating)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  );
}

export async function getReview(id: string): Promise<Review> {
  await delay();
  return clone(find(id));
}

export async function getReviewSummary(tourId?: string): Promise<ReviewSummary> {
  await delay();
  const list = reviews().filter((r) => !tourId || r.tourId === tourId);
  const approved = list.filter((r) => r.status === "approved");
  const breakdown: ReviewSummary["breakdown"] = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  approved.forEach((r) => (breakdown[r.rating] += 1));
  return {
    total: list.length,
    pending: list.filter((r) => r.status === "pending").length,
    approved: approved.length,
    average: approved.length ? approved.reduce((sum, r) => sum + r.rating, 0) / approved.length : 0,
    breakdown,
  };
}

export async function getTourRating(tourId: string): Promise<TourRatingSummary> {
  await delay(200);
  const approved = reviews().filter((r) => r.tourId === tourId && r.status === "approved");
  return {
    count: approved.length,
    average: approved.length ? approved.reduce((sum, r) => sum + r.rating, 0) / approved.length : 0,
  };
}

export async function moderateReview(
  id: string,
  action: "approve" | "hide",
  actor: string,
  reason?: string,
): Promise<Review> {
  await delay();
  const review = find(id);

  if (action === "approve") {
    if (review.status === "approved") throw new ApiError(409, "This review is already approved.");
    review.status = "approved";
    review.hiddenReason = undefined;
  } else {
    if (review.status === "hidden") throw new ApiError(409, "This review is already hidden.");
    if ((reason?.trim().length ?? 0) < 3) throw new ApiError(422, "A reason is required to hide a review.");
    review.status = "hidden";
    review.hiddenReason = reason!.trim();
  }
  review.moderatedAt = new Date().toISOString();
  review.moderatedBy = actor;
  return clone(review);
}

export async function saveReply(id: string, text: string, actor: string): Promise<Review> {
  await delay();
  const review = find(id);
  if (review.status !== "approved") throw new ApiError(409, "Approve this review before replying to it.");
  const trimmed = text.trim();
  if (trimmed.length < 3) throw new ApiError(422, "Write a reply of at least 3 characters.");
  if (trimmed.length > 1000) throw new ApiError(422, "Replies can be up to 1000 characters.");
  review.reply = { text: trimmed, at: new Date().toISOString(), actor };
  return clone(review);
}

export async function removeReply(id: string): Promise<Review> {
  await delay();
  const review = find(id);
  review.reply = undefined;
  return clone(review);
}

/** Used by the Notifications module (mock only): every review, without the simulated delay. */
export const snapshotReviews = (): Review[] => structuredClone(reviews());