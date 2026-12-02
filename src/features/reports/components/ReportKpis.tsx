import type { ReactNode } from "react";
import { StatCard } from "@/components/shared/StatCard";
import type { StatDelta } from "@/components/shared/StatCard";
import { comparisonLabel } from "@/features/dashboard/lib/date-range";
import type { ResolvedRange } from "@/features/dashboard/lib/date-range";
import { formatPercentDelta } from "@/lib/formatters";
import type { Kpi } from "@/types/dashboard";

export interface KpiCardSpec {
  key: string;
  label: string;
  icon: ReactNode;
  kpi: Kpi;
  format: (value: number) => string;
  /** false for figures where lower is better, null to show no comparison arrow colour. */
  higherIsBetter?: boolean | null;
}

function makeDelta({ kpi, higherIsBetter = true }: KpiCardSpec): StatDelta | undefined {
  if (higherIsBetter === null) return undefined;
  const value = formatPercentDelta(kpi.value, kpi.previous);
  if (!value) return undefined;
  const trend = kpi.value >= kpi.previous ? "up" : "down";
  return { value, trend, good: higherIsBetter ? trend === "up" : trend === "down" };
}

export function ReportKpis({ cards, range }: { cards: KpiCardSpec[]; range: ResolvedRange }) {
  const vs = comparisonLabel(range);
  return (
    <section aria-label="Key figures" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {cards.map((c) => (
        <StatCard key={c.key} label={c.label} value={c.format(c.kpi.value)} icon={c.icon} delta={makeDelta(c)} period={vs} />
      ))}
    </section>
  );
}