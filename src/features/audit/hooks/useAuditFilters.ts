import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { auditModules } from "@/features/audit/lib/meta";
import type { AppModule } from "@/lib/permissions";
import type { AuditFilters } from "@/types/audit";

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export function useAuditFilters() {
  const [params, setParams] = useSearchParams();

  const moduleParam = params.get("module");
  const moduleFilter = auditModules.find((m) => m === moduleParam);
  const actor = params.get("actor") || undefined;
  const fromParam = params.get("from");
  const toParam = params.get("to");
  const from = fromParam && DATE.test(fromParam) ? fromParam : undefined;
  const to = toParam && DATE.test(toParam) ? toParam : undefined;

  const filters = useMemo<AuditFilters>(
    () => ({ module: moduleFilter, actor, from, to }),
    [moduleFilter, actor, from, to],
  );

  const update = (key: string, value: string | undefined) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  return {
    filters,
    module: moduleFilter,
    actor,
    from,
    to,
    activeCount: [moduleFilter, actor, from, to].filter(Boolean).length,
    setModule: (value: AppModule | undefined) => update("module", value),
    setActor: (value: string | undefined) => update("actor", value),
    setFrom: (value: string | undefined) => update("from", value),
    setTo: (value: string | undefined) => update("to", value),
    clear: () => setParams(new URLSearchParams(), { replace: true }),
  };
}

export type AuditFilterState = ReturnType<typeof useAuditFilters>;