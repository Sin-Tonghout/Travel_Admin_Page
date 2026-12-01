import { Skeleton } from "@/components/ui/skeleton/Skeleton";
import { formatCurrency } from "@/lib/formatters";
import type { CouponSummary } from "@/types/promotion";

export function CouponSummaryCards({ summary, loading }: { summary?: CouponSummary; loading: boolean }) {
  const tiles = summary
    ? [
        { label: "Active coupons", value: String(summary.active), hint: `of ${summary.total} total` },
        { label: "Redemptions", value: String(summary.redemptions), hint: "On non-cancelled bookings" },
        { label: "Discount given", value: formatCurrency(summary.discountGiven), hint: "Across all coupons" },
      ]
    : [];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {loading || !summary
        ? [0, 1, 2].map((i) => <Skeleton key={i} className="h-24 w-full" />)
        : tiles.map((t) => (
            <div key={t.label} className="rounded-xl border border-border bg-surface p-4">
              <p className="text-xs font-medium text-foreground-muted">{t.label}</p>
              <p className="mt-1 text-xl font-semibold tabular-nums">{t.value}</p>
              <p className="mt-0.5 text-xs text-foreground-muted">{t.hint}</p>
            </div>
          ))}
    </div>
  );
}