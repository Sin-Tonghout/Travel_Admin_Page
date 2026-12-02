import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { toParam } from "@/features/dashboard/lib/date-range";
import { useDashboardRange } from "@/features/dashboard/hooks/useDashboardRange";
import { autoGroup } from "@/features/reports/lib/buckets";
import type { GroupBy, ReportFilters, ReportTab } from "@/types/report";

const TABS: ReportTab[] = ["sales", "bookings", "customers"];
const GROUPS: GroupBy[] = ["day", "week", "month"];

export function useReportParams(canSeeMoney: boolean) {
  const { range, setPreset, setCustom } = useDashboardRange();
  const [params, setParams] = useSearchParams();

  const tabParam = params.get("tab") as ReportTab | null;
  const requested = tabParam && TABS.includes(tabParam) ? tabParam : canSeeMoney ? "sales" : "bookings";
  const tab: ReportTab = requested === "sales" && !canSeeMoney ? "bookings" : requested;

  const tourId = params.get("tour") ?? undefined;
  const groupParam = params.get("group") as GroupBy | null;
  const group: GroupBy | "auto" = groupParam && GROUPS.includes(groupParam) ? groupParam : "auto";

  const from = toParam(range.from);
  const to = toParam(range.to);

  const filters = useMemo<ReportFilters>(
    () => ({ from, to, tourId, groupBy: group === "auto" ? autoGroup(from, to) : group }),
    [from, to, tourId, group],
  );

  const update = (patch: Record<string, string | undefined>) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
    setParams(next, { replace: true });
  };

  return {
    range,
    setPreset,
    setCustom,
    tab,
    tourId,
    group,
    filters,
    activeCount: (tourId ? 1 : 0) + (group !== "auto" ? 1 : 0),
    setTab: (value: ReportTab) => update({ tab: value }),
    setTour: (value: string | undefined) => update({ tour: value }),
    setGroup: (value: GroupBy | "auto") => update({ group: value === "auto" ? undefined : value }),
    clearFilters: () => update({ tour: undefined, group: undefined }),
  };
}