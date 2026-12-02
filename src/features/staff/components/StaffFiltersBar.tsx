import { FilterBar } from "@/components/ui/filter-bar/FilterBar";
import { Select } from "@/components/ui/select/Select";
import type { StaffFilterState } from "@/features/staff/hooks/useStaffFilters";
import { roleLabels, roles } from "@/lib/permissions";
import type { Role } from "@/types/auth";
import type { StaffStatus } from "@/types/staff";

export function StaffFiltersBar({ state }: { state: StaffFilterState }) {
  return (
    <FilterBar activeCount={state.activeCount} onClear={state.clear}>
      <div className="w-48">
        <Select
          value={state.role ?? "all"}
          onValueChange={(v) => state.setRole(v === "all" ? undefined : (v as Role))}
          options={[{ value: "all", label: "All roles" }, ...roles.map((r) => ({ value: r, label: roleLabels[r] }))]}
        />
      </div>
      <div className="w-44">
        <Select
          value={state.status ?? "all"}
          onValueChange={(v) => state.setStatus(v === "all" ? undefined : (v as StaffStatus))}
          options={[
            { value: "all", label: "All statuses" },
            { value: "active", label: "Active" },
            { value: "suspended", label: "Suspended" },
          ]}
        />
      </div>
    </FilterBar>
  );
}