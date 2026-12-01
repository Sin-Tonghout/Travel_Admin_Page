import { format, parseISO } from "date-fns";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { CircleCheck, EyeOff } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton/Skeleton";
import { customerId } from "@/features/customers/services/customerService";
import { HidePanel } from "@/features/reviews/components/HidePanel";
import { ReplyForm } from "@/features/reviews/components/ReplyForm";
import { ReviewStatusBadge } from "@/features/reviews/components/ReviewStatusBadge";
import { StarRating } from "@/features/reviews/components/StarRating";
import { useModerateReview, useRemoveReply, useReview, useSaveReply } from "@/features/reviews/hooks/useReviews";
import { ApiError } from "@/services/api-error";

const when = (iso: string) => format(parseISO(iso), "MMM d, yyyy, h:mm a");

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5 text-sm">
      <dt className="text-foreground-muted">{label}</dt>
      <dd className="text-right font-medium">{children}</dd>
    </div>
  );
}

export function ReviewDetailPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { data: r, isLoading, error, refetch } = useReview(id);
  const moderate = useModerateReview();
  const saveReply = useSaveReply(id);
  const removeReply = useRemoveReply(id);
  const [hiding, setHiding] = useState(false);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-72" />
        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <Skeleton className="h-72 w-full" />
          <Skeleton className="h-56 w-full" />
        </div>
      </div>
    );
  }

  if (error || !r) {
    const notFound = error instanceof ApiError && error.status === 404;
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-border bg-surface p-10 text-center">
        <h2 className="text-lg font-semibold">{notFound ? "Review not found" : "Could not load this review"}</h2>
        <p className="max-w-md text-sm text-foreground-muted">
          {notFound ? "It may have been removed." : error instanceof Error ? error.message : "Something went wrong."}
        </p>
        <div className="flex gap-2">
          {!notFound && <Button onClick={() => refetch()}>Try again</Button>}
          <Button variant="outline" onClick={() => navigate("/admin/reviews")}>
            Back to reviews
          </Button>
        </div>
      </div>
    );
  }

  const canApprove = r.status !== "approved";
  const canHide = r.status !== "hidden";

  return (
    <div className="space-y-6">
      <PageHeader
        title={r.id}
        description={`${r.tour} · ${r.customer}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <ReviewStatusBadge status={r.status} />
            {canApprove && (
              <Button onClick={() => moderate.mutate({ id: r.id, action: "approve" })} loading={moderate.isPending}>
                <CircleCheck className="size-4" aria-hidden /> Approve
              </Button>
            )}
            {canHide && !hiding && (
              <Button variant="outline" onClick={() => setHiding(true)}>
                <EyeOff className="size-4" aria-hidden /> Hide
              </Button>
            )}
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          {hiding && canHide && (
            <HidePanel
              submitting={moderate.isPending}
              onCancel={() => setHiding(false)}
              onSubmit={(reason) =>
                moderate.mutate({ id: r.id, action: "hide", reason }, { onSuccess: () => setHiding(false) })
              }
            />
          )}

          <article className="rounded-xl border border-border bg-surface p-5">
            <StarRating value={r.rating} size="md" />
            <h2 className="mt-2 text-lg font-semibold">{r.title}</h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed">{r.comment}</p>
            <p className="mt-4 text-xs text-foreground-muted">
              {r.customer} · {when(r.createdAt)}
            </p>
            {r.status === "hidden" && r.hiddenReason && (
              <p className="mt-4 rounded-lg bg-surface-muted p-3 text-sm">
                <span className="font-medium">Hidden:</span> {r.hiddenReason}
              </p>
            )}
          </article>

          <ReplyForm
            key={`${r.id}-${r.reply?.at ?? "none"}-${r.status}`}
            review={r}
            saving={saveReply.isPending}
            removing={removeReply.isPending}
            onSave={(text) => saveReply.mutate(text)}
            onRemove={() => {
              if (window.confirm("Remove the public reply?")) removeReply.mutate();
            }}
          />
        </div>

        <aside className="space-y-6 lg:self-start">
          <section className="rounded-xl border border-border bg-surface p-5">
            <h2 className="text-base font-semibold">Trip</h2>
            <dl className="mt-2 divide-y divide-border">
              <Row label="Booking">
                <Link to={`/admin/bookings/${r.bookingId}`} className="text-primary hover:underline">
                  {r.bookingId}
                </Link>
              </Row>
              <Row label="Tour">
                <Link to={`/admin/tours/${r.tourId}`} className="text-primary hover:underline">
                  {r.tour}
                </Link>
              </Row>
            </dl>
          </section>

          <section className="rounded-xl border border-border bg-surface p-5">
            <h2 className="text-base font-semibold">Customer</h2>
            <dl className="mt-2 divide-y divide-border">
              <Row label="Name">
                <Link to={`/admin/customers/${customerId(r.customerEmail)}`} className="text-primary hover:underline">
                  {r.customer}
                </Link>
              </Row>
              <Row label="Email">
                <a href={`mailto:${r.customerEmail}`} className="break-all text-primary hover:underline">
                  {r.customerEmail}
                </a>
              </Row>
            </dl>
          </section>

          {r.moderatedAt && (
            <section className="rounded-xl border border-border bg-surface p-5">
              <h2 className="text-base font-semibold">Moderation</h2>
              <p className="mt-2 text-sm text-foreground-muted">
                Last changed {when(r.moderatedAt)} by {r.moderatedBy}.
              </p>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}