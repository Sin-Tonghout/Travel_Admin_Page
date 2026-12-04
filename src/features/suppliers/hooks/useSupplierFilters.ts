import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { supplierCategories } from "@/features/suppliers/lib/categories";
import type { SupplierCategory, SupplierFilters, SupplierStatus } from "@/types/supplier";

export function useSupplierFilters() {
  const [params, setParams] = useSearchParams();

  const categoryParam = params.get("category");
  const statusParam = params.get("status");
  const category = supplierCategories.some((c) => c.value === categoryParam)
    ? (categoryParam as SupplierCategory)
    : undefined;
  const status = statusParam === "active" || statusParam === "inactive" ? statusParam : undefined;

  const filters = useMemo<SupplierFilters>(() => ({ category, status }), [category, status]);

  const update = (key: string, value: string | undefined) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  return {
    filters,
    category,
    status,
    activeCount: (category ? 1 : 0) + (status ? 1 : 0),
    setCategory: (value: SupplierCategory | undefined) => update("category", value),
    setStatus: (value: SupplierStatus | undefined) => update("status", value),
    clear: () => setParams(new URLSearchParams(), { replace: true }),
  };
}

export type SupplierFilterState = ReturnType<typeof useSupplierFilters>;