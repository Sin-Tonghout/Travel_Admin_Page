import type { AppModule } from "@/lib/permissions";
import type { AuditEntry } from "@/types/audit";
import type { Role } from "@/types/auth";

// Mock "database". It resets when the page reloads. Phase 10 moves the audit log to the server,
// where nobody can edit it. This file must not import services, so every service can import it.

export interface AuditActor {
  name: string;
  role: Role;
}

const MAX_ENTRIES = 1000;
const minutes = (n: number) => new Date(Date.now() - n * 60_000).toISOString();

const entry = (
  id: string,
  at: string,
  actor: string,
  actorRole: Role,
  module: AppModule,
  action: string,
  target: string,
  detail = "",
  href: string | null = null,
): AuditEntry => ({ id, at, actor, actorRole, module, action, target, detail, href });

// Sample history so the page and the dashboard card are not empty. Newest first.
let entries: AuditEntry[] = [
  entry("au1", minutes(8), "Jordan Lee", "admin", "bookings", "confirmed booking", "BK-1003", "Payment verified", "/admin/bookings/BK-1003"),
  entry("au2", minutes(25), "Sam Rivera", "manager", "tours", "updated pricing for", "Kulen Mountain", "", null),
  entry("au3", minutes(60), "Casey Park", "staff", "bookings", "cancelled booking", "BK-1004", "Reason: customer request", "/admin/bookings/BK-1004"),
  entry("au4", minutes(180), "Alex Morgan", "super_admin", "tours", "published tour", "Beng Mealea Explorer"),
  entry("au5", minutes(185), "Jordan Lee", "admin", "payments", "issued a refund for", "BK-1004", "Partial refund"),
  entry("au6", minutes(1440), "Sam Rivera", "manager", "destinations", "added destination", "Kep"),
  entry("au7", minutes(2880), "Alex Morgan", "super_admin", "staff", "added staff member", "Riley Chen", "Role: Manager"),
  entry("au8", minutes(4320), "Jordan Lee", "admin", "promotions", "created coupon", "WELCOME10"),
  entry("au9", minutes(5760), "Sam Rivera", "manager", "suppliers", "added supplier", "Angkor Palace Resort"),
  entry("au10", minutes(7200), "Casey Park", "staff", "reviews", "hid review on", "Tonle Sap Village", "Reason: contains personal details"),
];

let currentActor: AuditActor | null = null;

/** Called by AuthProvider so services know who is acting without taking the user as a parameter. */
export function setAuditActor(actor: AuditActor | null) {
  currentActor = actor;
}

export const getAuditActor = () => currentActor;

export function recordAudit(input: {
  module: AppModule;
  action: string;
  target: string;
  detail?: string;
  href?: string;
  /** Pass it when the service already knows who is acting. Otherwise the signed-in user is used. */
  actor?: AuditActor;
}) {
  const actor = input.actor ?? currentActor;
  const record: AuditEntry = {
    id: `au:${Date.now()}:${Math.random().toString(36).slice(2, 7)}`,
    at: new Date().toISOString(),
    actor: actor?.name ?? "System",
    actorRole: actor?.role ?? null,
    module: input.module,
    action: input.action,
    target: input.target,
    detail: input.detail ?? "",
    href: input.href ?? null,
  };
  entries = [record, ...entries].slice(0, MAX_ENTRIES);
}

export const allAuditEntries = (): readonly AuditEntry[] => entries;

export const recentAuditEntries = (limit: number): AuditEntry[] => entries.slice(0, limit);