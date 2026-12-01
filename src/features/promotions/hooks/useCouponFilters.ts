import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import type { CouponFilters, CouponStatus } from "@/types/promotion";

const STATUSES: CouponStatus[] = ["active", "scheduled", "expired", "used_up", "paused"];

export function useCouponFilters() {
  const [params, setParams] = useSearchParams();
  const statusParam = params.get("status");
  const status = STATUSES.includes(statusParam as CouponStatus) ? (statusParam as CouponStatus) : undefined;

  const filters = useMemo<CouponFilters>(() => ({ status }), [status]);

  const setStatus = (value: CouponStatus | undefined) => {
    const next = new URLSearchParams(params);
    if (value) next.set("status", value);
    else next.delete("status");
    setParams(next, { replace: true });
  };

  return {
    filters,
    status,
    activeCount: status ? 1 : 0,
    setStatus,
    clear: () => setParams(new URLSearchParams(), { replace: true }),
  };
}

export type CouponFilterState = ReturnType<typeof useCouponFilters>;