import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { DataTable } from "@/components/ui/data-table/DataTable";
import { ErrorState } from "@/components/ui/empty-state/EmptyState";
import { Select } from "@/components/ui/select/Select";
import { EntryCard } from "@/features/content/components/EntryCard";
import { buildEntryColumns } from "@/features/content/components/entryColumns";
import { useActor, useEntryList, useSetEntryStatus } from "@/features/content/hooks/useContent";
import { canPublishContent, kindLabels } from "@/features/content/lib/rules";
import { cn } from "@/lib/utils";
import type { ContentEntry, EntryKind, PublishStatus } from "@/types/content";

const NO_ENTRIES: ContentEntry[] = [];

interface Props {
  kind: EntryKind;
  status: PublishStatus | undefined;
  onStatusChange: (status: PublishStatus | undefined) => void;
}

/** The list for one kind of entry (posts or pages) with its status filter. */
export function EntriesPanel({ kind, status, onStatusChange }: Props) {
  const navigate = useNavigate();
  const actor = useActor();
  const { data, isLoading, isError, isFetching, refetch } = useEntryList({ kind, status: status ?? "all" });
  const { mutate: changeStatus } = useSetEntryStatus();
  const canPublish = canPublishContent(actor.role);
  const noun = kindLabels[kind];

  const columns = useMemo(
    () =>
      buildEntryColumns(canPublish, (e) =>
        changeStatus({ id: e.id, status: e.status === "published" ? "draft" : "published" }),
      ),
    [canPublish, changeStatus],
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="w-44">
          <label htmlFor="ct-status-filter" className="mb-1 block text-xs font-semibold text-foreground-muted">
            Status
          </label>
          <Select
            id="ct-status-filter"
            value={status ?? "all"}
            onValueChange={(v) => onStatusChange(v === "all" ? undefined : (v as PublishStatus))}
            options={[
              { value: "all", label: "All statuses" },
              { value: "draft", label: "Draft" },
              { value: "published", label: "Published" },
            ]}
          />
        </div>
      </div>

      {isError ? (
        <ErrorState
          title={`We couldn't load the ${noun.plural}`}
          description="Check your connection and try again."
          onRetry={() => refetch()}
        />
      ) : (
        <div aria-busy={isFetching} className={cn("transition-opacity duration-150", isFetching && !isLoading && "opacity-60")}>
          <DataTable<ContentEntry>
            columns={columns}
            data={data ?? NO_ENTRIES}
            loading={isLoading}
            pageSize={10}
            searchPlaceholder={`Search ${noun.plural} by title or slug`}
            emptyTitle={status ? `No ${noun.plural} match this filter` : `No ${noun.plural} yet`}
            emptyDescription={status ? "Try another status." : `Create your first ${noun.singular}.`}
            onRowClick={(row: ContentEntry) => navigate(`/admin/content/${row.id}`)}
            renderCard={(entry: ContentEntry) => <EntryCard entry={entry} />}
          />
        </div>
      )}
    </div>
  );
}