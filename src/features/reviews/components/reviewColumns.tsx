import type { ColumnDef } from "@tanstack/react-table";
import { format, parseISO } from "date-fns";
import { Link } from "react-router-dom";
import { ReviewStatusBadge } from "@/features/reviews/components/ReviewStatusBadge";
import { StarRating } from "@/features/reviews/components/StarRating";
import type { Review } from "@/types/review";

/**
 * Which columns stay as the window narrows:
 *   always:    Review, Customer, Status
 *   ≥ 768px:   + Date
 *   ≥ 1024px:  + Tour
 * Below 640px the page shows cards instead of this table.
 */
export function buildReviewColumns(): ColumnDef<Review>[] {
  return [
    {
      id: "review",
      header: "Review",
      accessorFn: (r) => `${r.id} ${r.title} ${r.comment} ${r.bookingId}`,
      cell: ({ row }) => (
        <div className="max-w-md">
          <StarRating value={row.original.rating} />
          <Link
            to={`/admin/reviews/${row.original.id}`}
            onClick={(e) => e.stopPropagation()}
            className="mt-0.5 block rounded-sm font-semibold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-ring"
          >
            {row.original.title}
          </Link>
          <p className="truncate text-xs text-foreground-muted">{row.original.comment}</p>
        </div>
      ),
    },
    {
      id: "customer",
      header: "Customer",
      accessorFn: (r) => `${r.customer} ${r.customerEmail}`,
      cell: ({ row }) => (
        <div>
          <p className="font-medium">{row.original.customer}</p>
          <p className="max-w-52 truncate text-xs text-foreground-muted">{row.original.customerEmail}</p>
        </div>
      ),
    },
    {
      accessorKey: "tour",
      header: "Tour",
      meta: { className: "hidden lg:table-cell" },
      cell: ({ row }) => <span className="block max-w-56 truncate">{row.original.tour}</span>,
    },
    {
      accessorKey: "createdAt",
      header: "Date",
      meta: { className: "hidden md:table-cell" },
      cell: ({ row }) => (
        <span className="whitespace-nowrap">{format(parseISO(row.original.createdAt), "MMM d, yyyy")}</span>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => <ReviewStatusBadge status={row.original.status} />,
    },
  ];
}