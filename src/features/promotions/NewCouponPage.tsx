import { useNavigate } from "react-router-dom";
import { PageHeader } from "@/components/layout/PageHeader";
import { CouponForm } from "@/features/promotions/components/CouponForm";
import { useCreateCoupon } from "@/features/promotions/hooks/usePromotions";

export function NewCouponPage() {
  const navigate = useNavigate();
  const create = useCreateCoupon();

  return (
    <>
      <PageHeader title="New coupon" description="Set the discount, when it runs and how often it can be used." />
      <CouponForm
        mode="create"
        isSubmitting={create.isPending}
        cancelTo="/admin/promotions"
        onSubmit={(input) => create.mutate(input, { onSuccess: (c) => navigate(`/admin/promotions/${c.id}`) })}
      />
    </>
  );
}