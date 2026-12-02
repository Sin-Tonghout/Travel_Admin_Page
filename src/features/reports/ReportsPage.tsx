import { CalendarRange, Download, Printer } from "lucide-react";
import type { ReactNode } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/empty-state/EmptyState";
import { Skeleton } from "@/components/ui/skeleton/Skeleton";
import { DateRangeFilter } from "@/features/dashboard/components/DateRangeFilter";
import { BookingsReportView } from "@/features/reports/components/BookingsReportView";
import { CustomersReportView } from "@/features/reports/components/CustomersReportView";
import { ReportFilters } from "@/features/reports/components/ReportFilters";
import { ReportTabs } from "@/features/reports/components/ReportTabs";
import { SalesReportView } from "@/features/reports/components/SalesReportView";
import { useReportParams } from "@/features/reports/hooks/useReportParams";
import {
  useBookingsReport,
  useCustomersReport,
  useReportTours,
  useSalesReport,
} from "@/features/reports/hooks/useReports";
import { downloadCsv } from "@/features/reports/lib/csv";
import { bookingsCsv, customersCsv, salesCsv } from "@/features/reports/lib/exports";
import { useCurrentUser } from "@/hooks/useAuth";
import { canAccess } from "@/lib/permissions";
import { cn } from "@/lib/utils";

// Prints only the report itself, not the sidebar, filters or buttons.
const printCss = `
@media print {
  body * { visibility: hidden; }
  #report, #report * { visibility: visible; }
  #report { position: absolute; left: 0; top: 0; width: 100%; }
}
`;

const TAB_TITLES = { sales: "Sales report", bookings: "Bookings report", customers: "Customers report" } as const;

function ReportSkeleton() {
  return (
    <div role="status" aria-busy="true" className="space-y-6">
      <span className="sr-only">Loading report…</span>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-28 w-full" />
        ))}
      </div>
      <Skeleton className="h-72 w-full" />
    </div>
  );
}

export function ReportsPage() {
  const user = useCurrentUser();
  const showMoney = canAccess(user.role, "payments");
  const p = useReportParams(showMoney);

  const sales = useSalesReport(p.filters, p.tab === "sales");
  const bookings = useBookingsReport(p.filters, p.tab === "bookings");
  const customers = useCustomersReport(p.filters, p.tab === "customers");
  const tours = useReportTours();
  const query = p.tab === "sales" ? sales : p.tab === "bookings" ? bookings : customers;
  const tourName = tours.data?.find((t) => t.id === p.tourId)?.name;

  const exportCsv = () => {
    let csv: string | undefined;
    if (p.tab === "sales" && sales.data) csv = salesCsv(sales.data.rows);
    if (p.tab === "bookings" && bookings.data) csv = bookingsCsv(bookings.data.rows, showMoney);
    if (p.tab === "customers" && customers.data) csv = customersCsv(customers.data.rows, showMoney);
    if (csv) downloadCsv(`${p.tab}-report_${p.filters.from}_to_${p.filters.to}.csv`, csv);
  };

  let content: ReactNode;
  if (query.isLoading) {
    content = <ReportSkeleton />;
  } else if (query.isError) {
    content = (
      <ErrorState
        title="We couldn't load this report"
        description="Check your connection and try again."
        onRetry={() => query.refetch()}
      />
    );
  } else if (p.tab === "sales" && sales.data) {
    content = <SalesReportView report={sales.data} range={p.range} />;
  } else if (p.tab === "bookings" && bookings.data) {
    content = <BookingsReportView report={bookings.data} range={p.range} />;
  } else if (p.tab === "customers" && customers.data) {
    content = <CustomersReportView report={customers.data} range={p.range} showMoney={showMoney} />;
  } else {
    content = <ReportSkeleton />;
  }

  return (
    <>
      <style>{printCss}</style>

      <PageHeader
        title="Reports"
        description="Sales, bookings and customers, with CSV export."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" leadingIcon={<Download className="size-4" />} onClick={exportCsv} disabled={!query.data}>
              Export CSV
            </Button>
            <Button variant="outline" size="sm" leadingIcon={<Printer className="size-4" />} onClick={() => window.print()} disabled={!query.data}>
              Print
            </Button>
          </div>
        }
      />

      <div className="mb-6 space-y-3">
        <DateRangeFilter range={p.range} onPreset={p.setPreset} onCustom={p.setCustom} />
        <ReportTabs tab={p.tab} showSales={showMoney} onChange={p.setTab} />
        <ReportFilters
          tourId={p.tourId}
          group={p.group}
          activeCount={p.activeCount}
          onTour={p.setTour}
          onGroup={p.setGroup}
          onClear={p.clearFilters}
        />
        <p aria-live="polite" className="flex flex-wrap items-center gap-2 text-sm text-foreground-muted">
          <CalendarRange className="size-4" />
          <span>
            Showing <strong className="text-foreground">{p.range.label}</strong>
          </span>
          <span aria-hidden>·</span>
          <span>{p.range.text}</span>
        </p>
      </div>

      <div id="report" aria-busy={query.isFetching} className={cn("transition-opacity duration-150", query.isFetching && "opacity-60")}>
        <div className="mb-4 hidden print:block">
          <h1 className="text-2xl font-bold">{TAB_TITLES[p.tab]}</h1>
          <p className="text-sm">
            {p.range.label} · {p.range.text}
            {tourName ? ` · ${tourName}` : ""}
          </p>
        </div>
        {content}
      </div>
    </>
  );
}