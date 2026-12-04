import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/empty-state/EmptyState";
import { Input } from "@/components/ui/input/Input";
import { Label } from "@/components/ui/label/Label";
import { Skeleton } from "@/components/ui/skeleton/Skeleton";
import { Textarea } from "@/components/ui/textarea/Textarea";
import { useResetTemplate, useSaveTemplate, useTemplates } from "@/features/notifications/hooks/useTemplates";
import { placeholders, renderTemplate, unknownPlaceholders } from "@/features/notifications/lib/templates";
import { useCurrentUser } from "@/hooks/useAuth";
import { canAccess } from "@/lib/permissions";
import { cn } from "@/lib/utils";
import type { EmailTemplate } from "@/types/notification";

function TemplateEditor({ template, canEdit }: { template: EmailTemplate; canEdit: boolean }) {
  const save = useSaveTemplate();
  const reset = useResetTemplate();
  const [subject, setSubject] = useState(template.subject);
  const [body, setBody] = useState(template.body);

  const unknown = [...unknownPlaceholders(subject), ...unknownPlaceholders(body)];
  const changed = subject.trim() !== template.subject || body.trim() !== template.body;
  const invalid =
    subject.trim().length < 1 || subject.trim().length > 120 || body.trim().length < 10 || unknown.length > 0;

  return (
    <div className="space-y-4">
      <section className="space-y-4 rounded-xl border border-border bg-surface p-5">
        <div>
          <h2 className="text-base font-semibold">{template.name}</h2>
          <p className="text-sm text-foreground-muted">{template.event}</p>
        </div>

        <div>
          <Label htmlFor="tpl-subject">Subject</Label>
          <Input id="tpl-subject" value={subject} disabled={!canEdit} onChange={(e) => setSubject(e.target.value)} />
        </div>

        <div>
          <Label htmlFor="tpl-body">Message</Label>
          <Textarea id="tpl-body" rows={10} value={body} disabled={!canEdit} onChange={(e) => setBody(e.target.value)} />
        </div>

        {unknown.length > 0 && (
          <p role="alert" className="text-xs text-danger">
            Unknown {unknown.length === 1 ? "placeholder" : "placeholders"}: {unknown.map((k) => `{{${k}}}`).join(", ")}
          </p>
        )}

        <details className="text-sm">
          <summary className="cursor-pointer font-medium">Available placeholders</summary>
          <ul className="mt-2 space-y-1">
            {placeholders.map((p) => (
              <li key={p.key}>
                <code className="rounded bg-surface-muted px-1.5 py-0.5 text-xs">{`{{${p.key}}}`}</code>{" "}
                <span className="text-foreground-muted">{p.description}</span>
              </li>
            ))}
          </ul>
        </details>

        {canEdit ? (
          <div className="flex justify-end gap-2">
            {template.customized && (
              <Button variant="outline" loading={reset.isPending} disabled={save.isPending} onClick={() => reset.mutate(template.id)}>
                Reset to default
              </Button>
            )}
            <Button
              loading={save.isPending}
              disabled={!changed || invalid || reset.isPending}
              onClick={() => save.mutate({ id: template.id, subject, body })}
            >
              Save
            </Button>
          </div>
        ) : (
          <p className="text-xs text-foreground-muted">Only people who can open Settings can edit email templates.</p>
        )}
      </section>

      <section aria-label="Preview" className="rounded-xl border border-border bg-surface p-5">
        <h3 className="text-sm font-semibold">Preview with sample data</h3>
        <div className="mt-3 rounded-lg border border-border bg-background p-4">
          <p className="text-sm font-semibold">{renderTemplate(subject)}</p>
          <p className="mt-3 whitespace-pre-line text-sm">{renderTemplate(body)}</p>
        </div>
      </section>
    </div>
  );
}

export function TemplatesView() {
  const user = useCurrentUser();
  const canEdit = canAccess(user.role, "settings");
  const { data, isLoading, isError, refetch } = useTemplates();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  if (isLoading) {
    return (
      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <ErrorState
        title="We couldn't load the templates"
        description="Check your connection and try again."
        onRetry={() => refetch()}
      />
    );
  }

  const selected = data.find((t) => t.id === selectedId) ?? data[0];

  return (
    <div className="space-y-4">
      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <nav aria-label="Email templates" className="space-y-1 lg:self-start">
          {data.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={t.id === selected.id}
              onClick={() => setSelectedId(t.id)}
              className={cn(
                "flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-left text-sm transition-colors",
                "focus-visible:outline-2 focus-visible:outline-ring",
                t.id === selected.id ? "border-primary bg-surface font-semibold" : "border-transparent hover:bg-surface-muted",
              )}
            >
              <span className="truncate">{t.name}</span>
              {t.customized && <span className="shrink-0 text-xs font-normal text-foreground-muted">Edited</span>}
            </button>
          ))}
        </nav>

        <TemplateEditor key={`${selected.id}:${selected.subject}:${selected.body}`} template={selected} canEdit={canEdit} />
      </div>

      <p className="text-xs text-foreground-muted">
        Nothing is emailed yet. These are the messages the system will send once the backend is connected (Phase 10).
      </p>
    </div>
  );
}