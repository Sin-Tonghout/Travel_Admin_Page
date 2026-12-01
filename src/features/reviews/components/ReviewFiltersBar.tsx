import { FilterBar } from "@/components/ui/filter-bar/FilterBar";
import { Select } from "@/components/ui/select/Select";
import type { ReviewFilterState } from "@/features/reviews/hooks/useReviewFilters";
import { useReviewTours } from "@/features/reviews/hooks/useReviews";
import type { Rating, ReviewStatus } from "@/types/review";

const statusOptions = [
  { value: "all", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "hidden", label: "Hidden" },
];

const ratingOptions = [
  { value: "all", label: "All ratings" },
  ...[5, 4, 3, 2, 1].map((n) => ({ value: String(n), label: `${n} ${n === 1 ? "star" : "stars"}` })),
];

export function ReviewFiltersBar({ state }: { state: ReviewFilterState }) {
  const { status, tourId, rating, activeCount, setStatus, setTour, setRating, clear } = state;
  const tours = useReviewTours();

  return (
    <FilterBar activeCount={activeCount} onClear={clear}>
      <div className="w-48">
        <Select
          value={status ?? "all"}
          onValueChange={(v) => setStatus(v === "all" ? undefined : (v as ReviewStatus))}
          options={statusOptions}
        />
      </div>
      <div className="w-64">
        <Select
          value={tourId ?? "all"}
          onValueChange={(v) => setTour(v === "all" ? undefined : v)}
          options={[{ value: "all", label: "All tours" }, ...(tours.data ?? []).map((t) => ({ value: t.id, label: t.name }))]}
        />
      </div>
      <div className="w-40">
        <Select
          value={rating ? String(rating) : "all"}
          onValueChange={(v) => setRating(v === "all" ? undefined : (Number(v) as Rating))}
          options={ratingOptions}
        />
      </div>
    </FilterBar>
  );
}