import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/components/ui/toast/Toaster";
import {
  createCoupon,
  deleteCoupon,
  getCoupon,
  getCouponSummary,
  listCoupons,
  listPromotionTours,
  setCouponPaused,
  updateCoupon,
} from "@/features/promotions/services/promotionService";
import { ApiError } from "@/services/api-error";
import { queryKeys } from "@/services/query-keys";
import type { CouponFilters, CouponInput } from "@/types/promotion";

const errorMessage = (err: unknown) => (err instanceof Error ? err.message : "Something went wrong.");

export function useCoupons(filters: CouponFilters) {
  return useQuery({
    queryKey: queryKeys.promotions.list(JSON.stringify(filters)),
    queryFn: () => listCoupons(filters),
    placeholderData: keepPreviousData,
  });
}

export function useCouponSummary() {
  return useQuery({ queryKey: queryKeys.promotions.summary, queryFn: getCouponSummary });
}

export function useCoupon(id: string) {
  return useQuery({
    queryKey: queryKeys.promotions.detail(id),
    queryFn: () => getCoupon(id),
    retry: (count, err) => !(err instanceof ApiError && err.status === 404) && count < 1,
  });
}

export function usePromotionTours() {
  return useQuery({ queryKey: queryKeys.promotions.tours, queryFn: listPromotionTours });
}

function useInvalidate() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: queryKeys.promotions.all });
}

export function useCreateCoupon() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (input: CouponInput) => createCoupon(input),
    onSuccess: (c) => {
      invalidate();
      toast.success(`Coupon ${c.code} created`);
    },
    onError: (err) => toast.error(errorMessage(err)),
  });
}

export function useUpdateCoupon(id: string) {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (input: CouponInput) => updateCoupon(id, input),
    onSuccess: (c) => {
      invalidate();
      toast.success(`Coupon ${c.code} saved`);
    },
    onError: (err) => toast.error(errorMessage(err)),
  });
}

export function useSetCouponPaused() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (v: { id: string; paused: boolean }) => setCouponPaused(v.id, v.paused),
    onSuccess: (c) => {
      invalidate();
      toast.success(c.paused ? `${c.code} paused` : `${c.code} resumed`);
    },
    onError: (err) => toast.error(errorMessage(err)),
  });
}

export function useDeleteCoupon() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (id: string) => deleteCoupon(id),
    onSuccess: () => {
      invalidate();
      toast.success("Coupon deleted");
    },
    onError: (err) => toast.error(errorMessage(err)),
  });
}