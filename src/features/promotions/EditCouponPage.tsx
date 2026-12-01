import { useNavigate, useParams } from "react-router-dom";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton/Skeleton";
import { CouponForm } from "@/features/promotions/components/CouponForm";
import { useCoupon, useUpdateCoupon } from "@/features/promotions/hooks/usePromotions";
import { ApiError } from "@/services/api-error";

export function EditCouponPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { data: c, isLoading, error, refetch } = useCoupon(id);
  const update = useUpdateCoupon(id);

  if (isLoading) return <Skeleton className="h-96 w-full" />;

  if (error || !c) {
    const notFound = error instanceof ApiError && error.status === 404;
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-border bg-surface p-10 text-center">
        <h2 className="text-lg font-semibold">{notFound ? "Coupon not found" : "Could not load this coupon"}</h2>
        <div className="flex gap-2">
          {!notFound && <Button onClick={() => refetch()}>Try again</Button>}
          <Button variant="outline" onClick={() => navigate("/admin/promotions")}>
            Back to promotions
          </Button>
        </div>
      </div>
    );
  }

  return (
    <>
      <PageHeader title={`Edit ${c.code}`} description={c.description} />
      <CouponForm
        mode="edit"
        initial={c}
        usedCount={c.usedCount}
        isSubmitting={update.isPending}
        cancelTo={`/admin/promotions/${c.id}`}
        onSubmit={(input) => update.mutate(input, { onSuccess: () => navigate(`/admin/promotions/${c.id}`) })}
      />
    </>
  );
}