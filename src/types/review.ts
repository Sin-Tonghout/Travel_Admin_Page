export type ReviewStatus = "pending" | "approved" | "hidden";

export type Rating = 1 | 2 | 3 | 4 | 5;

export interface ReviewReply {
  text: string;
  /** ISO timestamp. */
  at: string;
  actor: string;
}

export interface Review {
  /** e.g. RV-1007, derived from the booking id. */
  id: string;
  bookingId: string;
  tourId: string;
  tour: string;
  customer: string;
  customerEmail: string;
  rating: Rating;
  title: string;
  comment: string;
  /** ISO timestamp. */
  createdAt: string;
  status: ReviewStatus;
  hiddenReason?: string;
  moderatedAt?: string;
  moderatedBy?: string;
  reply?: ReviewReply;
}

export interface ReviewFilters {
  status?: ReviewStatus;
  tourId?: string;
  rating?: Rating;
}

export interface ReviewSummary {
  /** Every review, whatever its status. */
  total: number;
  pending: number;
  approved: number;
  /** Average of approved reviews only (0 when there are none). */
  average: number;
  /** Approved reviews per star rating. */
  breakdown: Record<Rating, number>;
}

export interface TourRatingSummary {
  average: number;
  count: number;
}