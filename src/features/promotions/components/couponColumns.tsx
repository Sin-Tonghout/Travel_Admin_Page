import type { ColumnDef } from "@tanstack/react-table";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { CouponStatusBadge } from "@/features/promotions/components/CouponStatusBadge";
import { discountLabel, formatRange, usageLabel } from "@/features/promotions/lib/format";
import { formatCurrency } from "@/lib/formatters";
import type { CouponListItem } from "@/types/promotion";

/**
 * Which columns stay as the window narrows:
 *   always:    Coupon, Discount, Status, Actions
 *   ≥ 768px:   + Usage
 *   ≥ 1024px:  + Valid
 * Below 640px the page shows cards instead of this table.
 */
export function buildCouponColumns(onTogglePause: (coupon: CouponListItem) => void): ColumnDef<CouponListItem>[] {
  return [
    {
      id: "coupon",
      header: "Coupon",
      accessorFn: (r) => `${r.code} ${r.description}`,
      cell: ({ row }) => (
        <div>
          <Link
            to={`/admin/promotions/${row.original.id}`}
            onClick={(e) => e.stopPropagation()}
            className="rounded-sm font-semibold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-ring"
          >
            {row.original.code}
          </Link>
          <p className="max-w-64 truncate text-xs text-foreground-muted">{row.original.description}</p>
        </div>
      ),
    },
    {
      id: "discount",
      header: "Discount",
      accessorFn: (r) => r.value,
      cell: ({ row }) => (
        <div>
          <p className="font-medium">{discountLabel(row.original)}</p>
          <p className="text-xs text-foreground-muted">
            {row.original.minSpend > 0 ? `Min. ${formatCurrency(row.original.minSpend)}` : "No minimum"}
          </p>
        </div>
      ),
    },
    {
      id: "usage",
      header: "Used",
      accessorFn: (r) => r.usedCount,
      meta: { className: "hidden md:table-cell" },
      cell: ({ row }) => (
        <span className="whitespace-nowrap tabular-nums">{usageLabel(row.original.usedCount, row.original.usageLimit)}</span>
      ),
    },
    {
      id: "valid",
      header: "Valid",
      accessorFn: (r) => r.startsAt,
      meta: { className: "hidden lg:table-cell" },
      cell: ({ row }) => <span className="whitespace-nowrap">{formatRange(row.original)}</span>,
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => <CouponStatusBadge status={row.original.status} />,
    },
    {
      id: "actions",
      header: () => <span className="sr-only">Actions</span>,
      enableSorting: false,
      enableGlobalFilter: false,
      cell: ({ row }) => {
        const { status, paused } = row.original;
        if (status === "expired" || status === "used_up") return null;
        return (
          <Button
            size="sm"
            variant="ghost"
            onClick={(e) => {
              e.stopPropagation();
              onTogglePause(row.original);
            }}
          >
            {paused ? "Resume" : "Pause"}
          </Button>
        );
      },
    },
  ];
}