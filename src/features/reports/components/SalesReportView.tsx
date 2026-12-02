import { Clock, DollarSign, Receipt, Tag, TrendingUp, Undo2 } from "lucide-react";
import { ChartCard } from "@/components/ui/charts/ChartCard";
import { RevenueChart } from "@/components/ui/charts/RevenueChart";
import { EmptyState } from "@/components/ui/empty-state/EmptyState";
import type { ResolvedRange } from "@/features/dashboard/lib/date-range";
import { BreakdownCard } from "@/features/reports/components/BreakdownCard";
import { ReportKpis } from "@/features/reports/components/ReportKpis";
import type { KpiCardSpec } from "@/features/reports/components/ReportKpis";
import { formatCurrency, formatNumber } from "@/lib/formatters";
import type { SalesReport } from "@/types/report";

export function SalesReportView({ report, range }: { report: SalesReport; range: ResolvedRange }) {
  const k = report.kpis;
  const money = (n: number) => formatCurrency(n);
  const cards: KpiCardSpec[] = [
    { key: "net", label: "Net revenue", icon: <DollarSign />, kpi: k.netRevenue, format: money },
    { key: "paid", label: "Paid bookings", icon: <Receipt />, kpi: k.paidCount, format: (n) => formatNumber(n) },
    { key: "avg", label: "Average booking value", icon: <TrendingUp />, kpi: k.averageOrder, format: money },
    { key: "disc", label: "Discounts given", icon: <Tag />, kpi: k.discounts, format: money, higherIsBetter: null },
    { key: "ref", label: "Refunded", icon: <Undo2 />, kpi: k.refunded, format: money, higherIsBetter: false },
    { key: "out", label: "Awaiting payment", icon: <Clock />, kpi: k.outstanding, format: money, higherIsBetter: false },
  ];

  const withPaid = (item: { value: number; count: number }) =>
    `${formatCurrency(item.value)} · ${formatNumber(item.count)} paid`;

  return (
    <div className="space-y-6">
      <ReportKpis cards={cards} range={range} />

      <ChartCard title="Revenue" description={`${range.label} · ${range.text}`}>
        {k.paidCount.value === 0 ? (
          <EmptyState title="No payments in this period" description="Try a different date range or tour." />
        ) : (
          <>
            <p className="sr-only">
              Revenue chart for {range.text}. Net revenue: {formatCurrency(k.netRevenue.value)}.
            </p>
            <RevenueChart data={report.series} />
          </>
        )}
      </ChartCard>

      <div className="grid gap-4 xl:grid-cols-3">
        <BreakdownCard title="Revenue by tour" description="Net of refunds" items={report.byTour} formatValue={withPaid} />
        <BreakdownCard
          title="Revenue by destination"
          description="Net of refunds"
          items={report.byDestination}
          formatValue={withPaid}
        />
        <BreakdownCard title="Payment methods" description="Net of refunds" items={report.byMethod} formatValue={withPaid} />
      </div>

      <p className="text-xs text-foreground-muted">
        Payments are counted by the day they were made. Revenue is net of refunds. Weeks start on Monday.
      </p>
    </div>
  );
}