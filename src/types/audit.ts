import type { AppModule } from "@/lib/permissions";
import type { Role } from "@/types/auth";

export interface AuditEntry {
  id: string;
  /** ISO timestamp. */
  at: string;
  actor: string;
  /** Null for system actions with no signed-in person. */
  actorRole: Role | null;
  module: AppModule;
  /** A verb phrase that reads after the name, e.g. "published post". */
  action: string;
  /** What it was done to, e.g. a title or booking id. */
  target: string;
  detail: string;
  href: string | null;
}

export interface AuditFilters {
  module?: AppModule;
  actor?: string;
  /** yyyy-MM-dd, inclusive. */
  from?: string;
  /** yyyy-MM-dd, inclusive. */
  to?: string;
}