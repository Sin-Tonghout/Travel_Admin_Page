import type { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { EntryStatusBadge } from "@/features/content/components/EntryStatusBadge";
import type { ContentEntry } from "@/types/content";

/**
 * Which columns stay as the window narrows:
 *   always:    Title, Status, Actions
 *   ≥ 768px:   + Slug
 *   ≥ 1024px:  + Updated
 * Below 640px the page shows cards instead of this table.
 */
export function buildEntryColumns(
  canPublish: boolean,
  onToggleStatus: (entry: ContentEntry) => void,
): ColumnDef<ContentEntry>[] {
  return [
    {
      accessorKey: "title",
      header: "Title",
      cell: ({ row }) => (
        <Link
          to={`/admin/content/${row.original.id}`}
          onClick={(e) => e.stopPropagation()}
          className="rounded-sm font-semibold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-ring"
        >
          {row.original.title}
        </Link>
      ),
    },
    {
      accessorKey: "slug",
      header: "Slug",
      meta: { className: "hidden md:table-cell" },
      cell: ({ row }) => <span className="text-foreground-muted">/{row.original.slug}</span>,
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => <EntryStatusBadge status={row.original.status} />,
    },
    {
      accessorKey: "updatedAt",
      header: "Updated",
      meta: { className: "hidden lg:table-cell" },
      cell: ({ row }) => (
        <span className="tabular-nums text-foreground-muted">{format(new Date(row.original.updatedAt), "d MMM yyyy")}</span>
      ),
    },
    {
      id: "actions",
      header: () => <span className="sr-only">Actions</span>,
      enableSorting: false,
      enableGlobalFilter: false,
      cell: ({ row }) =>
        canPublish ? (
          <Button
            size="sm"
            variant="ghost"
            onClick={(e) => {
              e.stopPropagation();
              onToggleStatus(row.original);
            }}
          >
            {row.original.status === "published" ? "Unpublish" : "Publish"}
          </Button>
        ) : null,
    },
  ];
}