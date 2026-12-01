import { Plus } from "lucide-react";
import { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table/DataTable";
import { ErrorState } from "@/components/ui/empty-state/EmptyState";
import { CouponCard } from "@/features/promotions/components/CouponCard";
import { buildCouponColumns } from "@/features/promotions/components/couponColumns";
import { CouponFiltersBar } from "@/features/promotions/components/CouponFiltersBar";
import { CouponSummaryCards } from "@/features/promotions/components/CouponSummaryCards";
import { useCouponFilters } from "@/features/promotions/hooks/useCouponFilters";
import { useCouponSummary, useCoupons, useSetCouponPaused } from "@/features/promotions/hooks/usePromotions";
import { cn } from "@/lib/utils";
import type { CouponListItem } from "@/types/promotion";

const NO_COUPONS: CouponListItem[] = [];

export function PromotionsPage() {
  const navigate = useNavigate();
  const filterState = useCouponFilters();
  const { data, isLoading, isError, isFetching, refetch } = useCoupons(filterState.filters);
  const summary = useCouponSummary();
  const setPaused = useSetCouponPaused();
  const columns = useMemo(
    () => buildCouponColumns((c) => setPaused.mutate({ id: c.id, paused: !c.paused })),
    [setPaused],
  );
  const filtered = filterState.activeCount > 0;

  return (
    <>
      <PageHeader
        title="Promotions"
        description="Create coupons and see how much they're used."
        actions={
          <Button asChild>
            <Link to="/admin/promotions/new">
              <Plus className="size-4" />
              New coupon
            </Link>
          </Button>
        }
      />

      <div className="space-y-4">
        <CouponSummaryCards summary={summary.data} loading={summary.isLoading} />
        <CouponFiltersBar state={filterState} />

        {isError ? (
          <ErrorState
            title="We couldn't load the coupons"
            description="Check your connection and try again."
            onRetry={() => refetch()}
          />
        ) : (
          <div aria-busy={isFetching} className={cn("transition-opacity duration-150", isFetching && !isLoading && "opacity-60")}>
            <DataTable<CouponListItem>
              columns={columns}
              data={data ?? NO_COUPONS}
              loading={isLoading}
              pageSize={10}
              searchPlaceholder="Search by code or description"
              emptyTitle={filtered ? "No coupons match this filter" : "No coupons yet"}
              emptyDescription={filtered ? "Try clearing the filter." : "Create your first coupon to offer a discount."}
              onRowClick={(row: CouponListItem) => navigate(`/admin/promotions/${row.id}`)}
              renderCard={(coupon: CouponListItem) => <CouponCard coupon={coupon} />}
            />
          </div>
        )}
      </div>
    </>
  );
}