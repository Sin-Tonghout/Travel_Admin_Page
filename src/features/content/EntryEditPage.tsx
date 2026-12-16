import { Trash2 } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { EntryForm } from "@/features/content/components/EntryForm";
import { EntryStatusBadge } from "@/features/content/components/EntryStatusBadge";
import { useActor, useDeleteEntry, useEntry, useUpdateEntry } from "@/features/content/hooks/useContent";
import { canDeleteContent, canPublishContent } from "@/features/content/lib/rules";
import { ApiError } from "@/services/api-error";

export function EntryEditPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const actor = useActor();
  const { data, isLoading, error, refetch } = useEntry(id);
  const update = useUpdateEntry(id);
  const remove = useDeleteEntry();

  if (isLoading) {
    return <div aria-busy="true" className="h-64 animate-pulse rounded-lg border bg-surface-muted" />;
  }

  if (error || !data) {
    const notFound = error instanceof ApiError && error.status === 404;
    return (
      <div role="alert" className="space-y-3 rounded-lg border bg-surface p-6">
        <p className="font-semibold">{notFound ? "This entry was not found" : "We couldn't load this entry"}</p>
        <p className="text-sm text-foreground-muted">
          {notFound ? "It may have been deleted." : "Check your connection and try again."}
        </p>
        <div className="flex gap-2">
          {notFound ? null : <Button onClick={() => refetch()}>Try again</Button>}
          <Button asChild variant="ghost">
            <Link to="/admin/content">Back to content</Link>
          </Button>
        </div>
      </div>
    );
  }

  const listUrl = `/admin/content${data.kind === "page" ? "?tab=pages" : ""}`;

  const onDelete = () => {
    // Temporary confirmation. Swap for the shared Dialog once its API is shared.
    if (!window.confirm(`Delete "${data.title}"? This cannot be undone.`)) return;
    remove.mutate(data.id, { onSuccess: () => navigate(listUrl) });
  };

  return (
    <>
      <PageHeader
        title={data.title}
        description={`Edit ${data.kind}`}
        actions={
          <div className="flex items-center gap-2">
            <EntryStatusBadge status={data.status} />
            {canDeleteContent(actor.role) ? (
              <Button variant="destructive" loading={remove.isPending} onClick={onDelete}>
                <Trash2 className="size-4" />
                Delete
              </Button>
            ) : null}
          </div>
        }
      />
      <EntryForm
        key={data.updatedAt}
        mode="edit"
        kind={data.kind}
        initial={data}
        canPublish={canPublishContent(actor.role)}
        isSubmitting={update.isPending}
        cancelTo={listUrl}
        onSubmit={(input) => update.mutate(input)}
      />
    </>
  );
}