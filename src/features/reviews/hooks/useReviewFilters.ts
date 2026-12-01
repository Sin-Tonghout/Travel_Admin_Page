import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import type { Rating, ReviewFilters, ReviewStatus } from "@/types/review";

const STATUSES: ReviewStatus[] = ["pending", "approved", "hidden"];

export function useReviewFilters() {
  const [params, setParams] = useSearchParams();

  const statusParam = params.get("status");
  const ratingParam = Number(params.get("rating"));
  const status = STATUSES.includes(statusParam as ReviewStatus) ? (statusParam as ReviewStatus) : undefined;
  const rating = [1, 2, 3, 4, 5].includes(ratingParam) ? (ratingParam as Rating) : undefined;
  const tourId = params.get("tour") ?? undefined;

  const filters = useMemo<ReviewFilters>(() => ({ status, tourId, rating }), [status, tourId, rating]);

  const update = (patch: Record<string, string | undefined>) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
    setParams(next, { replace: true });
  };

  return {
    filters,
    status,
    tourId,
    rating,
    activeCount: (status ? 1 : 0) + (tourId ? 1 : 0) + (rating ? 1 : 0),
    setStatus: (value: ReviewStatus | undefined) => update({ status: value }),
    setTour: (value: string | undefined) => update({ tour: value }),
    setRating: (value: Rating | undefined) => update({ rating: value ? String(value) : undefined }),
    clear: () => setParams(new URLSearchParams(), { replace: true }),
  };
}

export type ReviewFilterState = ReturnType<typeof useReviewFilters>;