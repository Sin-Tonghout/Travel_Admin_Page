import { format, parseISO } from "date-fns";
import { Repeat, UserPlus, Users, Wallet } from "lucide-react";
import { Link } from "react-router-dom";
import { EmptyState } from "@/components/ui/empty-state/EmptyState";
import { DashCard } from "@/features/dashboard/components/DashCard";
import type { ResolvedRange } from "@/features/dashboard/lib/date-range";
import { customerId } from "@/features/customers/services/customerService";
import { BreakdownCard } from "@/features/reports/components/BreakdownCard";
import { ReportKpis } from "@/features/reports/components/ReportKpis";
import type { KpiCardSpec } from "@/features/reports/components/ReportKpis";
import { formatCurrency, formatNumber } from "@/lib/formatters";
import type { CustomersReport } from "@/types/report";

interface Props {
  report: CustomersReport;
  range: ResolvedRange;
  showMoney: boolean;
}

export function CustomersReportView({ report, range, showMoney }: Props) {
  const k = report.kpis;
  const cards: KpiCardSpec[] = [
    { key: "active", label: "Active customers", icon: <Users />, kpi: k.active, format: (n) => formatNumber(n) },
    { key: "new", label: "New customers", icon: <UserPlus />, kpi: k.newCustomers, format: (n) => formatNumber(n) },
    { key: "returning", label: "Returning customers", icon: <Repeat />, kpi: k.returning, format: (n) => formatNumber(n) },
    ...(showMoney
      ? [{ key: "spend", label: "Average spend", icon: <Wallet />, kpi: k.averageSpend, format: (n: number) => formatCurrency(n) }]
      : []),
  ];

  return (
    <div className="space-y-6">
      <ReportKpis cards={cards} range={range} />

      <div className="grid gap-4 xl:grid-cols-3">
        <BreakdownCard
          title="New vs returning"
          description="Customers who booked in this period"
          items={report.bySegment}
          formatValue={(i) => formatNumber(i.count)}
        />

        <DashCard
          title={showMoney ? "Top customers by spend" : "Most active customers"}
          description={`${range.label} · top 10`}
          className="xl:col-span-2"
        >
          {report.topCustomers.length === 0 ? (
            <EmptyState title="No customers in this period" description="Try a different date range or tour." />
          ) : (
            <div className="-mx-5 overflow-x-auto px-5">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-xs uppercase tracking-wide text-foreground-muted">
                    <th scope="col" className="py-2 pr-4 font-semibold">Customer</th>
                    <th scope="col" className="py-2 pr-4 text-right font-semibold">Bookings</th>
                    {showMoney && <th scope="col" className="py-2 pr-4 text-right font-semibold">Spend</th>}
                    <th scope="col" className="hidden py-2 pr-4 font-semibold sm:table-cell">Last booking</th>
                    <th scope="col" className="py-2 font-semibold">Type</th>
                  </tr>
                </thead>
                <tbody>
                  {report.topCustomers.map((c) => (
                    <tr key={c.email} className="border-b last:border-0">
                      <td className="py-3 pr-4">
                        <Link to={`/admin/customers/${customerId(c.email)}`} className="font-medium text-primary hover:underline">
                          {c.name}
                        </Link>
                        <span className="block max-w-56 truncate text-xs text-foreground-muted">{c.email}</span>
                      </td>
                      <td className="py-3 pr-4 text-right tabular-nums">{c.bookings}</td>
                      {showMoney && <td className="py-3 pr-4 text-right font-semibold tabular-nums">{formatCurrency(c.spend)}</td>}
                      <td className="hidden whitespace-nowrap py-3 pr-4 sm:table-cell">
                        {format(parseISO(c.lastBooking), "MMM d, yyyy")}
                      </td>
                      <td className="py-3">{c.segment === "new" ? "New" : "Returning"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </DashCard>
      </div>

      <p className="text-xs text-foreground-muted">
        A customer is new when their first booking falls inside this period. Spend counts paid bookings, net of refunds.
      </p>
    </div>
  );
}