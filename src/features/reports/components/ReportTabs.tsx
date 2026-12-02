import { cn } from "@/lib/utils";
import type { ReportTab } from "@/types/report";

const TABS: { id: ReportTab; label: string }[] = [
  { id: "sales", label: "Sales" },
  { id: "bookings", label: "Bookings" },
  { id: "customers", label: "Customers" },
];

interface Props {
  tab: ReportTab;
  showSales: boolean;
  onChange: (tab: ReportTab) => void;
}

export function ReportTabs({ tab, showSales, onChange }: Props) {
  return (
    <div role="group" aria-label="Report type" className="inline-flex flex-wrap gap-1 rounded-lg border bg-surface p-1">
      {TABS.filter((t) => t.id !== "sales" || showSales).map((t) => {
        const active = tab === t.id;
        return (
          <button
            key={t.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(t.id)}
            className={cn(
              "rounded-md px-3 py-1.5 text-sm font-semibold transition-colors duration-150",
              "focus-visible:outline-2 focus-visible:outline-ring",
              active
                ? "bg-primary text-primary-foreground"
                : "text-foreground-muted hover:bg-surface-muted hover:text-foreground",
            )}
          >
            {t.label}
          </button>
        );
      })}
    </div>
  );
}