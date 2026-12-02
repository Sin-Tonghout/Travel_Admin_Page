import { FilterBar } from "@/components/ui/filter-bar/FilterBar";
import { Select } from "@/components/ui/select/Select";
import { useReportTours } from "@/features/reports/hooks/useReports";
import type { GroupBy } from "@/types/report";

interface Props {
  tourId?: string;
  group: GroupBy | "auto";
  activeCount: number;
  onTour: (id: string | undefined) => void;
  onGroup: (group: GroupBy | "auto") => void;
  onClear: () => void;
}

const groupOptions = [
  { value: "auto", label: "Group: automatic" },
  { value: "day", label: "Group by day" },
  { value: "week", label: "Group by week" },
  { value: "month", label: "Group by month" },
];

export function ReportFilters({ tourId, group, activeCount, onTour, onGroup, onClear }: Props) {
  const tours = useReportTours();

  return (
    <FilterBar activeCount={activeCount} onClear={onClear}>
      <div className="w-64">
        <Select
          value={tourId ?? "all"}
          onValueChange={(v) => onTour(v === "all" ? undefined : v)}
          options={[{ value: "all", label: "All tours" }, ...(tours.data ?? []).map((t) => ({ value: t.id, label: t.name }))]}
        />
      </div>
      <div className="w-48">
        <Select value={group} onValueChange={(v) => onGroup(v as GroupBy | "auto")} options={groupOptions} />
      </div>
    </FilterBar>
  );
}