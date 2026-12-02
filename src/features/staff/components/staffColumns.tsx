import type { ColumnDef } from "@tanstack/react-table";
import { format, parseISO } from "date-fns";
import { Link } from "react-router-dom";
import { Avatar } from "@/components/ui/avatar/Avatar";
import { Button } from "@/components/ui/button";
import { RoleBadge, StaffStatusBadge } from "@/features/staff/components/StaffBadges";
import type { StaffMember } from "@/types/staff";

export const formatLastSignIn = (iso: string | null) => (iso ? format(parseISO(iso), "MMM d, yyyy, h:mm a") : "Never");

/**
 * Which columns stay as the window narrows:
 *   always:    Name, Role, Status, Actions
 *   ≥ 768px:   + Last sign-in
 * Below 640px the page shows cards instead of this table.
 */
export function buildStaffColumns(
  currentUserId: string,
  onToggleStatus: (member: StaffMember) => void,
): ColumnDef<StaffMember>[] {
  return [
    {
      id: "name",
      header: "Name",
      accessorFn: (r) => `${r.name} ${r.email}`,
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <Avatar name={row.original.name} size="sm" />
          <div className="min-w-0">
            <Link
              to={`/admin/staff/${row.original.id}/edit`}
              onClick={(e) => e.stopPropagation()}
              className="rounded-sm font-semibold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-ring"
            >
              {row.original.name}
            </Link>
            {row.original.id === currentUserId && <span className="ml-2 text-xs text-foreground-muted">(you)</span>}
            <p className="max-w-56 truncate text-xs text-foreground-muted">{row.original.email}</p>
          </div>
        </div>
      ),
    },
    {
      accessorKey: "role",
      header: "Role",
      cell: ({ row }) => <RoleBadge role={row.original.role} />,
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => <StaffStatusBadge status={row.original.status} />,
    },
    {
      accessorKey: "lastSignInAt",
      header: "Last sign-in",
      meta: { className: "hidden md:table-cell" },
      cell: ({ row }) => <span className="whitespace-nowrap">{formatLastSignIn(row.original.lastSignInAt)}</span>,
    },
    {
      id: "actions",
      header: () => <span className="sr-only">Actions</span>,
      enableSorting: false,
      enableGlobalFilter: false,
      cell: ({ row }) =>
        row.original.id === currentUserId ? null : (
          <Button
            size="sm"
            variant="ghost"
            onClick={(e) => {
              e.stopPropagation();
              onToggleStatus(row.original);
            }}
          >
            {row.original.status === "active" ? "Suspend" : "Reactivate"}
          </Button>
        ),
    },
  ];
}