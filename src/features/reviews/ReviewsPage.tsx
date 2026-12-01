import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "@/components/layout/PageHeader";
import { DataTable } from "@/components/ui/data-table/DataTable";
import { ErrorState } from "@/components/ui/empty-state/EmptyState";
import { buildReviewColumns } from "@/features/reviews/components/reviewColumns";
import { ReviewCard } from "@/features/reviews/components/ReviewCard";
import { ReviewFiltersBar } from "@/features/reviews/components/ReviewFiltersBar";
import { ReviewSummaryCards } from "@/features/reviews/components/ReviewSummaryCards";
import { useReviewFilters } from "@/features/reviews/hooks/useReviewFilters";
import { useReviewSummary, useReviews } from "@/features/reviews/hooks/useReviews";
import { cn } from "@/lib/utils";
import type { Review } from "@/types/review";

const NO_REVIEWS: Review[] = [];

export function ReviewsPage() {
  const navigate = useNavigate();
  const filterState = useReviewFilters();
  const { data, isLoading, isError, isFetching, refetch } = useReviews(filterState.filters);
  const summary = useReviewSummary(filterState.tourId);
  const columns = useMemo(() => buildReviewColumns(), []);
  const filtered = filterState.activeCount > 0;

  return (
    <>
      <PageHeader title="Reviews" description="Moderate what travelers say and reply to them publicly." />

      <div className="space-y-4">
        <ReviewSummaryCards summary={summary.data} loading={summary.isLoading} />
        <ReviewFiltersBar state={filterState} />

        {isError ? (
          <ErrorState
            title="We couldn't load the reviews"
            description="Check your connection and try again."
            onRetry={() => refetch()}
          />
        ) : (
          <div aria-busy={isFetching} className={cn("transition-opacity duration-150", isFetching && !isLoading && "opacity-60")}>
            <DataTable<Review>
              columns={columns}
              data={data ?? NO_REVIEWS}
              loading={isLoading}
              pageSize={10}
              searchPlaceholder="Search by review, customer, tour or booking"
              emptyTitle={filtered ? "No reviews match these filters" : "No reviews yet"}
              emptyDescription={filtered ? "Try clearing some filters." : "Reviews appear here after trips are completed."}
              onRowClick={(row: Review) => navigate(`/admin/reviews/${row.id}`)}
              renderCard={(review: Review) => <ReviewCard review={review} />}
            />
          </div>
        )}
      </div>
    </>
  );
}