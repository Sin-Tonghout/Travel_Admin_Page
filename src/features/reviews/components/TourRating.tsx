import { Link } from "react-router-dom";
import { Skeleton } from "@/components/ui/skeleton/Skeleton";
import { StarRating } from "@/features/reviews/components/StarRating";
import { useTourRating } from "@/features/reviews/hooks/useReviews";

export function TourRating({ tourId }: { tourId: string }) {
  const { data, isLoading } = useTourRating(tourId);

  if (isLoading) return <Skeleton className="h-5 w-40" />;
  if (!data || data.count === 0) {
    return <span className="text-sm text-foreground-muted">No approved reviews yet</span>;
  }

  return (
    <Link
      to={`/admin/reviews?tour=${tourId}`}
      className="inline-flex items-center gap-2 text-sm hover:underline focus-visible:outline-2 focus-visible:outline-ring"
    >
      <StarRating value={data.average} />
      <span className="font-semibold tabular-nums">{data.average.toFixed(1)}</span>
      <span className="text-foreground-muted">
        ({data.count} {data.count === 1 ? "review" : "reviews"})
      </span>
    </Link>
  );
}