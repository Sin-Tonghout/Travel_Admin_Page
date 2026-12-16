import { Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table/DataTable";
import { ErrorState } from "@/components/ui/empty-state/EmptyState";
import { Select } from "@/components/ui/select/Select";
import { BannerCard } from "@/features/content/components/BannerCard";
import { buildBannerColumns } from "@/features/content/components/bannerColumns";
import { BannerForm } from "@/features/content/components/BannerForm";
import { useActor } from "@/features/content/hooks/useContent";
import {
  useBannerList,
  useCreateBanner,
  useDeleteBanner,
  useSetBannerPaused,
  useUpdateBanner,
} from "@/features/content/hooks/useBanners";
import { canDeleteContent, canPublishContent } from "@/features/content/lib/rules";
import { cn } from "@/lib/utils";
import type { BannerListItem, BannerState } from "@/types/content";

const NO_BANNERS: BannerListItem[] = [];

interface Props {
  state: BannerState | undefined;
  onStateChange: (state: BannerState | undefined) => void;
}

export function BannersPanel({ state, onStateChange }: Props) {
  const actor = useActor();
  const canPublish = canPublishContent(actor.role);
  const canDelete = canDeleteContent(actor.role);
  // "new" opens an empty form; an id opens that banner; null closes the form.
  const [editing, setEditing] = useState<string | null>(null);

  const { data, isLoading, isError, isFetching, refetch } = useBannerList({ state: state ?? "all" });
  const create = useCreateBanner();
  const update = useUpdateBanner();
  const remove = useDeleteBanner();
  const { mutate: setPaused } = useSetBannerPaused();

  const columns = useMemo(
    () =>
      buildBannerColumns(
        canPublish,
        (b) => setEditing(b.id),
        (b) => setPaused({ id: b.id, paused: !b.paused }),
      ),
    [canPublish, setPaused],
  );

  const editingBanner = editing && editing !== "new" ? data?.find((b) => b.id === editing) : undefined;
  const close = () => setEditing(null);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="w-44">
          <label htmlFor="bn-state-filter" className="mb-1 block text-xs font-semibold text-foreground-muted">
            State
          </label>
          <Select
            id="bn-state-filter"
            value={state ?? "all"}
            onValueChange={(v) => onStateChange(v === "all" ? undefined : (v as BannerState))}
            options={[
              { value: "all", label: "All states" },
              { value: "active", label: "Active" },
              { value: "scheduled", label: "Scheduled" },
              { value: "expired", label: "Expired" },
              { value: "paused", label: "Paused" },
            ]}
          />
        </div>
        <Button onClick={() => setEditing("new")}>
          <Plus className="size-4" />
          New banner
        </Button>
      </div>

      {editing === "new" || editingBanner ? (
        <BannerForm
          key={editingBanner?.id ?? "new"}
          initial={editingBanner}
          canPublish={canPublish}
          isSubmitting={create.isPending || update.isPending}
          onCancel={close}
          onSubmit={(input) =>
            editingBanner
              ? update.mutate({ id: editingBanner.id, input }, { onSuccess: close })
              : create.mutate(input, { onSuccess: close })
          }
          onDelete={
            editingBanner && canDelete
              ? () => {
                  // Temporary confirmation. Swap for the shared Dialog once its API is shared.
                  if (window.confirm(`Delete "${editingBanner.title}"? This cannot be undone.`)) {
                    remove.mutate(editingBanner.id, { onSuccess: close });
                  }
                }
              : undefined
          }
        />
      ) : null}

      {isError ? (
        <ErrorState title="We couldn't load the banners" description="Check your connection and try again." onRetry={() => refetch()} />
      ) : (
        <div aria-busy={isFetching} className={cn("transition-opacity duration-150", isFetching && !isLoading && "opacity-60")}>
          <DataTable<BannerListItem>
            columns={columns}
            data={data ?? NO_BANNERS}
            loading={isLoading}
            pageSize={10}
            searchPlaceholder="Search banners by title or link"
            emptyTitle={state ? "No banners match this filter" : "No banners yet"}
            emptyDescription={state ? "Try another state." : "Create a banner for your homepage or promotions."}
            onRowClick={(row: BannerListItem) => setEditing(row.id)}
            renderCard={(banner: BannerListItem) => <BannerCard banner={banner} />}
          />
        </div>
      )}
    </div>
  );
}