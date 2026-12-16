import { formatDistanceToNow, parseISO } from "date-fns";
import { recentAuditEntries } from "@/features/audit/lib/auditStore";
import type { ActivityEntry } from "@/types/dashboard";

/** The newest audit entries in the shape the dashboard's "Recent admin activity" card expects. */
export function recentActivityEntries(limit: number): ActivityEntry[] {
  return recentAuditEntries(limit).map((e) => ({
    id: e.id,
    actor: e.actor,
    action: e.action,
    target: e.target,
    time: formatDistanceToNow(parseISO(e.at), { addSuffix: true }),
  }));
}