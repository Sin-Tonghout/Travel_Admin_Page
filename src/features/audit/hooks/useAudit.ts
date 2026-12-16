import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { listAuditActors, listAuditEntries } from "@/features/audit/services/auditService";
import { ApiError } from "@/services/api-error";
import { queryKeys } from "@/services/query-keys";
import type { AuditFilters } from "@/types/audit";

const retry = (count: number, err: unknown) => !(err instanceof ApiError && err.status === 403) && count < 1;

export function useAuditList(filters: AuditFilters) {
  return useQuery({
    queryKey: queryKeys.audit.list(JSON.stringify(filters)),
    queryFn: () => listAuditEntries(filters),
    placeholderData: keepPreviousData,
    retry,
  });
}

export function useAuditActors() {
  return useQuery({ queryKey: queryKeys.audit.actors, queryFn: listAuditActors, retry });
}