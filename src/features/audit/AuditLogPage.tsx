import { PageHeader } from "@/components/layout/PageHeader";
import { DataTable } from "@/components/ui/data-table/DataTable";
import { ErrorState } from "@/components/ui/empty-state/EmptyState";
import { AuditCard } from "@/features/audit/components/AuditCard";
import { auditColumns } from "@/features/audit/components/auditColumns";
import { AuditFiltersBar } from "@/features/audit/components/AuditFiltersBar";
import { useAuditActors, useAuditList } from "@/features/audit/hooks/useAudit";
import { useAuditFilters } from "@/features/audit/hooks/useAuditFilters";
import { cn } from "@/lib/utils";
import type { AuditEntry } from "@/types/audit";

const NO_ENTRIES: AuditEntry[] = [];

export function AuditLogPage() {
  const filterState = useAuditFilters();
  const { data, isLoading, isError, isFetching, refetch } = useAuditList(filterState.filters);
  const actors = useAuditActors();
  const filtered = filterState.activeCount > 0;

  return (
    <>
      <PageHeader title="Audit logs" description="Who did what, newest first. Only Super Admins can see this page." />

      <div className="space-y-4">
        <AuditFiltersBar state={filterState} people={actors.data ?? []} />

        {isError ? (
          <ErrorState title="We couldn't load the audit log" description="Check your connection and try again." onRetry={() => refetch()} />
        ) : (
          <div aria-busy={isFetching} className={cn("transition-opacity duration-150", isFetching && !isLoading && "opacity-60")}>
            <DataTable<AuditEntry>
              columns={auditColumns}
              data={data ?? NO_ENTRIES}
              loading={isLoading}
              pageSize={15}
              searchPlaceholder="Search by person, action or target"
              emptyTitle={filtered ? "No entries match these filters" : "No activity recorded yet"}
              emptyDescription={filtered ? "Try clearing some filters." : "Admin actions will appear here."}
              renderCard={(entry: AuditEntry) => <AuditCard entry={entry} />}
            />
          </div>
        )}
      </div>
    </>
  );
}