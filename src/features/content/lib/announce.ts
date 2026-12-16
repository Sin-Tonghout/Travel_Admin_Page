import { recordAudit } from "@/features/audit/lib/auditStore";
import { kindLabels } from "@/features/content/lib/rules";
import type { Actor } from "@/features/content/services/contentService";
import { emitNotification } from "@/features/notifications/lib/events";
import type { ContentEntry } from "@/types/content";

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Writes the audit entry and, for changes worth a heads-up, a notification. */
export function announceEntry(
  entry: ContentEntry,
  verb: string,
  actor: Actor,
  options: { notify?: boolean; href?: string } = {},
) {
  const noun = kindLabels[entry.kind].singular;
  const href = options.href ?? `/admin/content/${entry.id}`;
  recordAudit({ module: "content", action: `${verb} ${noun}`, target: entry.title, href, actor });
  if (options.notify ?? true) {
    emitNotification({ kind: "content", title: `${cap(noun)} ${verb}`, body: entry.title, href });
  }
}