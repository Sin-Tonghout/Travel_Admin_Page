import { format, parseISO } from "date-fns";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Pause, Pencil, Play, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton/Skeleton";
import { BookingStatusBadge } from "@/features/bookings/components/BookingStatusBadge";
import { CouponStatusBadge } from "@/features/promotions/components/CouponStatusBadge";
import {
  useCoupon,
  useDeleteCoupon,
  usePromotionTours,
  useSetCouponPaused,
} from "@/features/promotions/hooks/usePromotions";
import { discountLabel, formatRange, usageLabel } from "@/features/promotions/lib/format";
import { formatCurrency } from "@/lib/formatters";
import { ApiError } from "@/services/api-error";

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5 text-sm">
      <dt className="text-foreground-muted">{label}</dt>
      <dd className="text-right font-medium">{children}</dd>
    </div>
  );
}

export function CouponDetailPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { data: c, isLoading, error, refetch } = useCoupon(id);
  const tours = usePromotionTours();
  const setPaused = useSetCouponPaused();
  const remove = useDeleteCoupon();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-80 w-full" />
      </div>
    );
  }

  if (error || !c) {
    const notFound = error instanceof ApiError && error.status === 404;
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-border bg-surface p-10 text-center">
        <h2 className="text-lg font-semibold">{notFound ? "Coupon not found" : "Could not load this coupon"}</h2>
        <div className="flex gap-2">
          {!notFound && <Button onClick={() => refetch()}>Try again</Button>}
          <Button variant="outline" onClick={() => navigate("/admin/promotions")}>
            Back to promotions
          </Button>
        </div>
      </div>
    );
  }

  const tourNames = c.tourIds.map((tid) => tours.data?.find((t) => t.id === tid)?.name ?? tid);
  const canPause = c.status !== "expired" && c.status !== "used_up";
  const pct = c.usageLimit ? Math.min(100, Math.round((c.usedCount / c.usageLimit) * 100)) : 0;

  const handleDelete = () => {
    if (!window.confirm(`Delete coupon ${c.code}? This can't be undone.`)) return;
    remove.mutate(c.id, { onSuccess: () => navigate("/admin/promotions") });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={c.code}
        description={c.description}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <CouponStatusBadge status={c.status} />
            {canPause && (
              <Button
                variant="outline"
                onClick={() => setPaused.mutate({ id: c.id, paused: !c.paused })}
                loading={setPaused.isPending}
              >
                {c.paused ? <Play className="size-4" aria-hidden /> : <Pause className="size-4" aria-hidden />}
                {c.paused ? "Resume" : "Pause"}
              </Button>
            )}
            <Button variant="outline" onClick={() => navigate(`/admin/promotions/${c.id}/edit`)}>
              <Pencil className="size-4" aria-hidden /> Edit
            </Button>
            <Button variant="destructive" onClick={handleDelete} loading={remove.isPending}>
              <Trash2 className="size-4" aria-hidden /> Delete
            </Button>
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <section className="rounded-xl border border-border bg-surface">
          <h2 className="border-b border-border px-5 py-4 text-base font-semibold">Redemptions</h2>
          {c.usage.length === 0 ? (
            <p className="p-5 text-sm text-foreground-muted">No bookings have used this coupon yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-xs text-foreground-muted">
                  <tr className="border-b border-border">
                    <th className="px-5 py-2.5 font-medium">Booking</th>
                    <th className="px-3 py-2.5 font-medium">Customer</th>
                    <th className="px-3 py-2.5 font-medium">Date</th>
                    <th className="px-3 py-2.5 font-medium">Discount</th>
                    <th className="px-5 py-2.5 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {c.usage.map((u) => (
                    <tr key={u.bookingId}>
                      <td className="px-5 py-3">
                        <Link to={`/admin/bookings/${u.bookingId}`} className="font-medium text-primary hover:underline">
                          {u.bookingId}
                        </Link>
                      </td>
                      <td className="px-3 py-3">{u.customer}</td>
                      <td className="whitespace-nowrap px-3 py-3">{format(parseISO(u.at), "MMM d, yyyy")}</td>
                      <td className="px-3 py-3 tabular-nums">− {formatCurrency(u.discount)}</td>
                      <td className="px-5 py-3">
                        <BookingStatusBadge status={u.bookingStatus} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <aside className="space-y-6 lg:self-start">
          <section className="rounded-xl border border-border bg-surface p-5">
            <h2 className="text-base font-semibold">Usage</h2>
            <p className="mt-2 text-2xl font-semibold tabular-nums">{usageLabel(c.usedCount, c.usageLimit)}</p>
            {c.usageLimit && (
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-border" aria-hidden>
                <div className="h-full bg-primary" style={{ width: `${pct}%` }} />
              </div>
            )}
            <p className="mt-2 text-sm text-foreground-muted">{formatCurrency(c.discountGiven)} given in discounts.</p>
          </section>

          <section className="rounded-xl border border-border bg-surface p-5">
            <h2 className="text-base font-semibold">Terms</h2>
            <dl className="mt-2 divide-y divide-border">
              <Row label="Discount">{discountLabel(c)}</Row>
              <Row label="Minimum spend">{c.minSpend > 0 ? formatCurrency(c.minSpend) : "None"}</Row>
              <Row label="Valid">{formatRange(c)}</Row>
              <Row label="Tours">{tourNames.length > 0 ? tourNames.join(", ") : "All tours"}</Row>
            </dl>
          </section>
        </aside>
      </div>
    </div>
  );
}