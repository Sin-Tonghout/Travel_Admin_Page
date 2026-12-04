import type { ColumnDef } from "@tanstack/react-table";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { CategoryBadge, SupplierStatusBadge } from "@/features/suppliers/components/SupplierBadges";
import type { SupplierListItem } from "@/types/supplier";

/**
 * Which columns stay as the window narrows:
 *   always:    Supplier, Category, Status, Actions
 *   ≥ 768px:   + Contact
 *   ≥ 1024px:  + Tours
 * Below 640px the page shows cards instead of this table.
 */
export function buildSupplierColumns(onToggleStatus: (supplier: SupplierListItem) => void): ColumnDef<SupplierListItem>[] {
  return [
    {
      accessorKey: "name",
      header: "Supplier",
      cell: ({ row }) => (
        <Link
          to={`/admin/suppliers/${row.original.id}`}
          onClick={(e) => e.stopPropagation()}
          className="rounded-sm font-semibold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-ring"
        >
          {row.original.name}
        </Link>
      ),
    },
    {
      accessorKey: "category",
      header: "Category",
      cell: ({ row }) => <CategoryBadge category={row.original.category} />,
    },
    {
      id: "contact",
      header: "Contact",
      accessorFn: (r) => `${r.contactName} ${r.email} ${r.phone}`,
      meta: { className: "hidden md:table-cell" },
      cell: ({ row }) => (
        <div>
          <p className="font-medium">{row.original.contactName || "—"}</p>
          <p className="max-w-52 truncate text-xs text-foreground-muted">{row.original.email || row.original.phone || "—"}</p>
        </div>
      ),
    },
    {
      accessorKey: "tourCount",
      header: "Tours",
      meta: { className: "hidden lg:table-cell" },
      cell: ({ row }) => <span className="tabular-nums">{row.original.tourCount}</span>,
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => <SupplierStatusBadge status={row.original.status} />,
    },
    {
      id: "actions",
      header: () => <span className="sr-only">Actions</span>,
      enableSorting: false,
      enableGlobalFilter: false,
      cell: ({ row }) => (
        <Button
          size="sm"
          variant="ghost"
          onClick={(e) => {
            e.stopPropagation();
            onToggleStatus(row.original);
          }}
        >
          {row.original.status === "active" ? "Deactivate" : "Activate"}
        </Button>
      ),
    },
  ];
}