import { format, parseISO } from "date-fns";
import { AuditTarget } from "@/features/audit/components/auditColumns";
import { moduleLabel } from "@/features/audit/lib/meta";
import { roleLabels } from "@/lib/permissions";
import type { AuditEntry } from "@/types/audit";

export function AuditCard({ entry }: { entry: AuditEntry }) {
  return (
    <div className="space-y-1 rounded-lg border bg-surface p-4">
      <p className="text-sm">
        <span className="font-semibold">{entry.actor}</span> {entry.action} <AuditTarget entry={entry} />
      </p>
      {entry.detail ? <p className="text-xs text-foreground-muted">{entry.detail}</p> : null}
      <p className="text-xs text-foreground-muted">
        {format(parseISO(entry.at), "d MMM yyyy, HH:mm")} · {moduleLabel(entry.module)}
        {entry.actorRole ? ` · ${roleLabels[entry.actorRole]}` : ""}
      </p>
    </div>
  );
}