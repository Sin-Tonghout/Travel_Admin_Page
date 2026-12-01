import { format, parseISO } from "date-fns";
import { ReviewStatusBadge } from "@/features/reviews/components/ReviewStatusBadge";
import { StarRating } from "@/features/reviews/components/StarRating";
import type { Review } from "@/types/review";

export function ReviewCard({ review }: { review: Review }) {
  return (
    <div className="space-y-2 rounded-xl border border-border bg-surface p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <StarRating value={review.rating} />
          <p className="mt-0.5 font-semibold text-primary">{review.title}</p>
        </div>
        <ReviewStatusBadge status={review.status} />
      </div>
      <p className="line-clamp-2 text-sm text-foreground-muted">{review.comment}</p>
      <p className="text-xs text-foreground-muted">
        {review.customer} · {review.tour} · {format(parseISO(review.createdAt), "MMM d, yyyy")}
      </p>
    </div>
  );
}