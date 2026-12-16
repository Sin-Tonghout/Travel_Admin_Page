import { useNavigate, useSearchParams } from "react-router-dom";
import { PageHeader } from "@/components/layout/PageHeader";
import { EntryForm } from "@/features/content/components/EntryForm";
import { useActor, useCreateEntry } from "@/features/content/hooks/useContent";
import { canPublishContent } from "@/features/content/lib/rules";
import type { EntryKind } from "@/types/content";

export function EntryCreatePage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const kind: EntryKind = params.get("kind") === "page" ? "page" : "post";
  const listUrl = `/admin/content${kind === "page" ? "?tab=pages" : ""}`;
  const actor = useActor();
  const create = useCreateEntry();

  return (
    <>
      <PageHeader title={kind === "post" ? "New post" : "New page"} description="Save as a draft or publish right away." />
      <EntryForm
        mode="create"
        kind={kind}
        canPublish={canPublishContent(actor.role)}
        isSubmitting={create.isPending}
        cancelTo={listUrl}
        onSubmit={(input) => create.mutate(input, { onSuccess: () => navigate(listUrl) })}
      />
    </>
  );
}