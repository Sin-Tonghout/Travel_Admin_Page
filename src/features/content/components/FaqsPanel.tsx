import { ChevronDown, ChevronUp, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/empty-state/EmptyState";
import { Input } from "@/components/ui/input/Input";
import { Label } from "@/components/ui/label/Label";
import { EntryStatusBadge } from "@/features/content/components/EntryStatusBadge";
import { FaqForm } from "@/features/content/components/FaqForm";
import { useActor } from "@/features/content/hooks/useContent";
import {
  useCreateFaq,
  useCreateGroup,
  useDeleteFaq,
  useDeleteGroup,
  useFaqData,
  useMoveFaq,
  useMoveGroup,
  useRenameGroup,
  useSetFaqPublished,
  useUpdateFaq,
} from "@/features/content/hooks/useFaqs";
import { canDeleteContent, canPublishContent } from "@/features/content/lib/rules";
import type { Faq, FaqGroup } from "@/types/content";

/** id null means a new question in that group. */
interface Editing {
  id: string | null;
  groupId: string;
}

export function FaqsPanel() {
  const actor = useActor();
  const canPublish = canPublishContent(actor.role);
  const canDelete = canDeleteContent(actor.role);

  const { data, isLoading, isError, refetch } = useFaqData();
  const createGroup = useCreateGroup();
  const renameGroup = useRenameGroup();
  const moveGroup = useMoveGroup();
  const deleteGroup = useDeleteGroup();
  const createFaq = useCreateFaq();
  const updateFaq = useUpdateFaq();
  const setPublished = useSetFaqPublished();
  const moveFaq = useMoveFaq();
  const deleteFaq = useDeleteFaq();

  const [editing, setEditing] = useState<Editing | null>(null);
  const [renaming, setRenaming] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [newGroup, setNewGroup] = useState("");

  if (isLoading) return <div aria-busy="true" className="h-48 animate-pulse rounded-lg border bg-surface-muted" />;
  if (isError || !data) {
    return <ErrorState title="We couldn't load the FAQs" description="Check your connection and try again." onRetry={() => refetch()} />;
  }

  const closeForm = () => setEditing(null);

  const onDeleteGroup = (g: FaqGroup) => {
    // Temporary confirmation. Swap for the shared Dialog once its API is shared.
    if (window.confirm(`Delete the group "${g.name}"?`)) deleteGroup.mutate(g.id);
  };
  const onDeleteFaq = (f: Faq) => {
    if (window.confirm(`Delete "${f.question}"? This cannot be undone.`)) deleteFaq.mutate(f.id);
  };

  return (
    <div className="space-y-4">
      {canPublish ? (
        <form
          className="flex flex-wrap items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!newGroup.trim()) return;
            createGroup.mutate(newGroup, { onSuccess: () => setNewGroup("") });
          }}
        >
          <div className="w-64">
            <Label htmlFor="faq-new-group">New group</Label>
            <Input id="faq-new-group" value={newGroup} placeholder="Before you travel" onChange={(e) => setNewGroup(e.target.value)} />
          </div>
          <Button type="submit" variant="outline" loading={createGroup.isPending}>
            <Plus className="size-4" />
            Add group
          </Button>
        </form>
      ) : null}

      {data.groups.length === 0 ? (
        <p className="rounded-lg border bg-surface p-6 text-sm text-foreground-muted">
          No FAQ groups yet.{canPublish ? " Add a group to start." : " An Admin needs to add the first group."}
        </p>
      ) : null}

      {data.groups.map((g, gi) => {
        const items = data.faqs.filter((f) => f.groupId === g.id);
        const formHere = editing?.groupId === g.id ? editing : null;
        return (
          <section key={g.id} aria-labelledby={`faq-group-${g.id}`} className="overflow-hidden rounded-lg border bg-surface">
            <header className="flex flex-wrap items-center justify-between gap-2 p-3">
              {renaming === g.id ? (
                <form
                  className="flex items-center gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    renameGroup.mutate({ id: g.id, name: renameValue }, { onSuccess: () => setRenaming(null) });
                  }}
                >
                  <Input aria-label="Group name" value={renameValue} onChange={(e) => setRenameValue(e.target.value)} />
                  <Button type="submit" size="sm" loading={renameGroup.isPending}>
                    Save
                  </Button>
                  <Button type="button" size="sm" variant="ghost" onClick={() => setRenaming(null)}>
                    Cancel
                  </Button>
                </form>
              ) : (
                <h3 id={`faq-group-${g.id}`} className="font-semibold">
                  {g.name} <span className="text-xs font-normal text-foreground-muted">({items.length})</span>
                </h3>
              )}

              {canPublish && renaming !== g.id ? (
                <div className="flex items-center gap-1">
                  <Button size="sm" variant="ghost" aria-label={`Move group ${g.name} up`} disabled={gi === 0} onClick={() => moveGroup.mutate({ id: g.id, direction: "up" })}>
                    <ChevronUp className="size-4" aria-hidden />
                  </Button>
                  <Button size="sm" variant="ghost" aria-label={`Move group ${g.name} down`} disabled={gi === data.groups.length - 1} onClick={() => moveGroup.mutate({ id: g.id, direction: "down" })}>
                    <ChevronDown className="size-4" aria-hidden />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setRenaming(g.id);
                      setRenameValue(g.name);
                    }}
                  >
                    Rename
                  </Button>
                  {canDelete ? (
                    <Button size="sm" variant="ghost" aria-label={`Delete group ${g.name}`} onClick={() => onDeleteGroup(g)}>
                      <Trash2 className="size-4" aria-hidden />
                    </Button>
                  ) : null}
                </div>
              ) : null}
            </header>

            {items.length === 0 ? <p className="border-t px-3 py-4 text-sm text-foreground-muted">No questions in this group yet.</p> : null}

            <ul className="divide-y border-t">
              {items.map((f, i) => (
                <li key={f.id} className="flex flex-wrap items-start justify-between gap-3 p-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium">{f.question}</p>
                      <EntryStatusBadge status={f.published ? "published" : "draft"} />
                    </div>
                    <p className="mt-1 line-clamp-2 text-sm text-foreground-muted">{f.answer}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1">
                    {canPublish ? (
                      <>
                        <Button size="sm" variant="ghost" aria-label={`Move "${f.question}" up`} disabled={i === 0} onClick={() => moveFaq.mutate({ id: f.id, direction: "up" })}>
                          <ChevronUp className="size-4" aria-hidden />
                        </Button>
                        <Button size="sm" variant="ghost" aria-label={`Move "${f.question}" down`} disabled={i === items.length - 1} onClick={() => moveFaq.mutate({ id: f.id, direction: "down" })}>
                          <ChevronDown className="size-4" aria-hidden />
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setPublished.mutate({ id: f.id, published: !f.published })}>
                          {f.published ? "Unpublish" : "Publish"}
                        </Button>
                      </>
                    ) : null}
                    <Button size="sm" variant="ghost" onClick={() => setEditing({ id: f.id, groupId: g.id })}>
                      Edit
                    </Button>
                    {canDelete ? (
                      <Button size="sm" variant="ghost" aria-label={`Delete "${f.question}"`} onClick={() => onDeleteFaq(f)}>
                        <Trash2 className="size-4" aria-hidden />
                      </Button>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>

            {formHere ? (
              <FaqForm
                key={formHere.id ?? "new"}
                groups={data.groups}
                initial={formHere.id ? data.faqs.find((f) => f.id === formHere.id) : undefined}
                defaultGroupId={g.id}
                canPublish={canPublish}
                isSubmitting={createFaq.isPending || updateFaq.isPending}
                onCancel={closeForm}
                onSubmit={(input) =>
                  formHere.id
                    ? updateFaq.mutate({ id: formHere.id, input }, { onSuccess: closeForm })
                    : createFaq.mutate(input, { onSuccess: closeForm })
                }
              />
            ) : (
              <div className="border-t p-3">
                <Button size="sm" variant="outline" onClick={() => setEditing({ id: null, groupId: g.id })}>
                  <Plus className="size-4" />
                  Add question
                </Button>
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}