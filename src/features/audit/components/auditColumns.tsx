import type { ColumnDef } from "@tanstack/react-table";
import { format, parseISO } from "date-fns";
import { Link } from "react-router-dom";
import { moduleLabel } from "@/features/audit/lib/meta";
import { roleLabels } from "@/lib/permissions";
import type { AuditEntry } from "@/types/audit";

export function AuditTarget({ entry }: { entry: AuditEntry }) {
  return entry.href ? (
    <Link
      to={entry.href}
      onClick={(e) => e.stopPropagation()}
      className="rounded-sm font-semibold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-ring"
    >
      {entry.target}
    </Link>
  ) : (
    <span className="font-semibold">{entry.target}</span>
  );
}

/**
 * Which columns stay as the window narrows:
 *   always:    When, Activity, Who
 *   ≥ 768px:   + Module
 * Below 640px the page shows cards instead of this table.
 */
export const auditColumns: ColumnDef<AuditEntry>[] = [
  {
    accessorKey: "at",
    header: "When",
    cell: ({ row }) => (
      <span className="whitespace-nowrap tabular-nums text-foreground-muted">
        {format(parseISO(row.original.at), "d MMM yyyy, HH:mm")}
      </span>
    ),
  },
  {
    id: "activity",
    header: "Activity",
    accessorFn: (r) => `${r.action} ${r.target} ${r.detail}`,
    cell: ({ row }) => (
      <div>
        <p>
          {row.original.action} <AuditTarget entry={row.original} />
        </p>
        {row.original.detail ? <p className="text-xs text-foreground-muted">{row.original.detail}</p> : null}
      </div>
    ),
  },
  {
    accessorKey: "actor",
    header: "Who",
    cell: ({ row }) => (
      <div>
        <p className="font-medium">{row.original.actor}</p>
        <p className="text-xs text-foreground-muted">
          {row.original.actorRole ? roleLabels[row.original.actorRole] : "System"}
        </p>
      </div>
    ),
  },
  {
    accessorKey: "module",
    header: "Module",
    meta: { className: "hidden md:table-cell" },
    cell: ({ row }) => <span className="text-foreground-muted">{moduleLabel(row.original.module)}</span>,
  },
];