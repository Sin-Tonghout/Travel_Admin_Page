import { FilterBar } from "@/components/ui/filter-bar/FilterBar";
import { Select } from "@/components/ui/select/Select";
import type { SupplierFilterState } from "@/features/suppliers/hooks/useSupplierFilters";
import { supplierCategories } from "@/features/suppliers/lib/categories";
import type { SupplierCategory, SupplierStatus } from "@/types/supplier";

export function SupplierFiltersBar({ state }: { state: SupplierFilterState }) {
  return (
    <FilterBar activeCount={state.activeCount} onClear={state.clear}>
      <div className="w-48">
        <Select
          value={state.category ?? "all"}
          onValueChange={(v) => state.setCategory(v === "all" ? undefined : (v as SupplierCategory))}
          options={[{ value: "all", label: "All categories" }, ...supplierCategories.map((c) => ({ value: c.value, label: c.label }))]}
        />
      </div>
      <div className="w-44">
        <Select
          value={state.status ?? "all"}
          onValueChange={(v) => state.setStatus(v === "all" ? undefined : (v as SupplierStatus))}
          options={[
            { value: "all", label: "All statuses" },
            { value: "active", label: "Active" },
            { value: "inactive", label: "Inactive" },
          ]}
        />
      </div>
    </FilterBar>
  );
}