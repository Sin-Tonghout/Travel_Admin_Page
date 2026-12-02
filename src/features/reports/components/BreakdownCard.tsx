import { EmptyState } from "@/components/ui/empty-state/EmptyState";
import { ProgressBar } from "@/components/ui/progress/ProgressBar";
import { DashCard } from "@/features/dashboard/components/DashCard";
import type { RankedItem } from "@/types/report";

interface Props {
  title: string;
  description?: string;
  items: RankedItem[];
  /** The text shown on the right of each row. */
  formatValue: (item: RankedItem) => string;
  className?: string;
}

export function BreakdownCard({ title, description, items, formatValue, className }: Props) {
  const max = Math.max(...items.map((i) => i.value), 1);
  const visible = items.filter((i) => i.value > 0 || i.count > 0);

  return (
    <DashCard title={title} description={description} className={className}>
      {visible.length === 0 ? (
        <EmptyState title="No data" description="Nothing to show for this period." />
      ) : (
        <ol className="space-y-4">
          {visible.map((item) => (
            <li key={item.id} className="space-y-1.5">
              <div className="flex items-center gap-3">
                <span className="min-w-0 flex-1 truncate text-sm font-semibold">{item.label}</span>
                <span className="text-sm tabular-nums text-foreground-muted">{formatValue(item)}</span>
              </div>
              <ProgressBar value={(item.value / max) * 100} label={`${item.label}: ${formatValue(item)}`} />
            </li>
          ))}
        </ol>
      )}
    </DashCard>
  );
}