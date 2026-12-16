import { format, parseISO } from "date-fns";
import { allAuditEntries, getAuditActor } from "@/features/audit/lib/auditStore";
import { ApiError } from "@/services/api-error";
import type { AuditEntry, AuditFilters } from "@/types/audit";

// Mock "database". Phase 10 replaces these functions with API calls, and the server must enforce this check.
const delay = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms));
const clone = <T>(value: T): T => structuredClone(value);

function assertSuperAdmin() {
  if (getAuditActor()?.role !== "super_admin") throw new ApiError(403, "Only a Super Admin can read the audit log.");
}

export async function listAuditEntries(filters: AuditFilters): Promise<AuditEntry[]> {
  await delay();
  assertSuperAdmin();
  return allAuditEntries()
    .filter((e) => !filters.module || e.module === filters.module)
    .filter((e) => !filters.actor || e.actor === filters.actor)
    .filter((e) => {
      const day = format(parseISO(e.at), "yyyy-MM-dd");
      return (!filters.from || day >= filters.from) && (!filters.to || day <= filters.to);
    })
    .map(clone);
}

export async function listAuditActors(): Promise<string[]> {
  await delay(200);
  assertSuperAdmin();
  return [...new Set(allAuditEntries().map((e) => e.actor))].sort((a, b) => a.localeCompare(b));
}