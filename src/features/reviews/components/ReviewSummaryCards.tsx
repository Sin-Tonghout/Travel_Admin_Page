import { Skeleton } from "@/components/ui/skeleton/Skeleton";
import { StarRating } from "@/features/reviews/components/StarRating";
import type { Rating, ReviewSummary } from "@/types/review";

function Stat({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <p className="text-xs font-medium text-foreground-muted">{label}</p>
      <p className="mt-1 text-xl font-semibold tabular-nums">{value}</p>
      {hint && <p className="mt-0.5 text-xs text-foreground-muted">{hint}</p>}
    </div>
  );
}

export function ReviewSummaryCards({ summary, loading }: { summary?: ReviewSummary; loading: boolean }) {
  if (loading || !summary) {
    return (
      <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <Skeleton className="h-40 w-full" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-1">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      </div>
    );
  }

  const max = Math.max(1, ...Object.values(summary.breakdown));

  return (
    <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
      <section className="flex flex-col gap-5 rounded-xl border border-border bg-surface p-5 sm:flex-row sm:items-center">
        <div className="shrink-0 text-center sm:w-36">
          <p className="text-4xl font-bold tabular-nums">{summary.approved ? summary.average.toFixed(1) : "—"}</p>
          <StarRating value={summary.average} size="md" className="mt-1" />
          <p className="mt-1 text-xs text-foreground-muted">
            {summary.approved} approved {summary.approved === 1 ? "review" : "reviews"}
          </p>
        </div>
        <ul className="w-full space-y-1.5" aria-label="Approved reviews by rating">
          {([5, 4, 3, 2, 1] as Rating[]).map((n) => (
            <li key={n} className="flex items-center gap-3 text-xs">
              <span className="w-10 shrink-0 text-foreground-muted">{n} {n === 1 ? "star" : "stars"}</span>
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-border" aria-hidden>
                <span className="block h-full bg-highlight" style={{ width: `${(summary.breakdown[n] / max) * 100}%` }} />
              </span>
              <span className="w-6 text-right tabular-nums">{summary.breakdown[n]}</span>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-1">
        <Stat label="All reviews" value={summary.total} />
        <Stat
          label="Awaiting moderation"
          value={summary.pending}
          hint={summary.pending > 0 ? "Approve or hide them" : "Nothing to review"}
        />
      </div>
    </div>
  );
}