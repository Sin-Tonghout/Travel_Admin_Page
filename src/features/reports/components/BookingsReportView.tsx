import { CalendarCheck, CircleX, Hourglass, Luggage, Percent } from "lucide-react";
import { BookingsChart } from "@/components/ui/charts/BookingsChart";
import { ChartCard } from "@/components/ui/charts/ChartCard";
import { EmptyState } from "@/components/ui/empty-state/EmptyState";
import type { ResolvedRange } from "@/features/dashboard/lib/date-range";
import { BreakdownCard } from "@/features/reports/components/BreakdownCard";
import { ReportKpis } from "@/features/reports/components/ReportKpis";
import type { KpiCardSpec } from "@/features/reports/components/ReportKpis";
import { formatNumber } from "@/lib/formatters";
import type { BookingsReport } from "@/types/report";

export function BookingsReportView({ report, range }: { report: BookingsReport; range: ResolvedRange }) {
  const k = report.kpis;
  const cards: KpiCardSpec[] = [
    { key: "total", label: "Bookings made", icon: <CalendarCheck />, kpi: k.total, format: (n) => formatNumber(n) },
    { key: "cancelled", label: "Cancelled", icon: <CircleX />, kpi: k.cancelled, format: (n) => formatNumber(n), higherIsBetter: false },
    { key: "rate", label: "Cancellation rate", icon: <Percent />, kpi: k.cancellationRate, format: (n) => `${n}%`, higherIsBetter: false },
    { key: "travelers", label: "Travelers", icon: <Luggage />, kpi: k.travelers, format: (n) => formatNumber(n) },
    { key: "lead", label: "Average lead time", icon: <Hourglass />, kpi: k.leadDays, format: (n) => `${n} days`, higherIsBetter: null },
  ];

  return (
    <div className="space-y-6">
      <ReportKpis cards={cards} range={range} />

      <ChartCard title="Bookings made" description={`${range.label} · ${range.text}`}>
        {k.total.value === 0 ? (
          <EmptyState title="No bookings in this period" description="Try a different date range or tour." />
        ) : (
          <>
            <p className="sr-only">
              Bookings chart for {range.text}. Total: {formatNumber(k.total.value)} bookings.
            </p>
            <BookingsChart data={report.series} />
          </>
        )}
      </ChartCard>

      <div className="grid gap-4 xl:grid-cols-2">
        <BreakdownCard
          title="By status"
          description="Where bookings made in this period stand now"
          items={report.byStatus}
          formatValue={(i) => formatNumber(i.count)}
        />
        <BreakdownCard
          title="Bookings by tour"
          description="Travelers exclude cancelled bookings"
          items={report.byTour}
          formatValue={(i) => `${formatNumber(i.value)} bookings · ${formatNumber(i.count)} travelers`}
        />
      </div>

      <p className="text-xs text-foreground-muted">
        Bookings are counted by the day they were made. Lead time is the days between booking and travel.
      </p>
    </div>
  );
}