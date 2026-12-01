import { FilterBar } from "@/components/ui/filter-bar/FilterBar";
import { Select } from "@/components/ui/select/Select";
import type { CouponFilterState } from "@/features/promotions/hooks/useCouponFilters";
import type { CouponStatus } from "@/types/promotion";

const options = [
  { value: "all", label: "All statuses" },
  { value: "active", label: "Active" },
  { value: "scheduled", label: "Scheduled" },
  { value: "paused", label: "Paused" },
  { value: "used_up", label: "Used up" },
  { value: "expired", label: "Expired" },
];

export function CouponFiltersBar({ state }: { state: CouponFilterState }) {
  return (
    <FilterBar activeCount={state.activeCount} onClear={state.clear}>
      <div className="w-48">
        <Select
          value={state.status ?? "all"}
          onValueChange={(v) => state.setStatus(v === "all" ? undefined : (v as CouponStatus))}
          options={options}
        />
      </div>
    </FilterBar>
  );
}