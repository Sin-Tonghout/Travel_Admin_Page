import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input/Input";
import { Select } from "@/components/ui/select/Select";
import type { AuditFilterState } from "@/features/audit/hooks/useAuditFilters";
import { auditModules, moduleLabel } from "@/features/audit/lib/meta";
import type { AppModule } from "@/lib/permissions";

function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div className="w-44">
      <label htmlFor={id} className="mb-1 block text-xs font-semibold text-foreground-muted">
        {label}
      </label>
      {children}
    </div>
  );
}

export function AuditFiltersBar({ state, people }: { state: AuditFilterState; people: string[] }) {
  return (
    <div className="flex flex-wrap items-end gap-3">
      <Field id="au-module" label="Module">
        <Select
          id="au-module"
          value={state.module ?? "all"}
          onValueChange={(v) => state.setModule(v === "all" ? undefined : (v as AppModule))}
          options={[
            { value: "all", label: "All modules" },
            ...auditModules.map((m) => ({ value: m, label: moduleLabel(m) })),
          ]}
        />
      </Field>
      <Field id="au-actor" label="Person">
        <Select
          id="au-actor"
          value={state.actor ?? "all"}
          onValueChange={(v) => state.setActor(v === "all" ? undefined : v)}
          options={[{ value: "all", label: "Everyone" }, ...people.map((p) => ({ value: p, label: p }))]}
        />
      </Field>
      <Field id="au-from" label="From">
        <Input id="au-from" type="date" value={state.from ?? ""} onChange={(e) => state.setFrom(e.target.value || undefined)} />
      </Field>
      <Field id="au-to" label="To">
        <Input id="au-to" type="date" value={state.to ?? ""} onChange={(e) => state.setTo(e.target.value || undefined)} />
      </Field>
      {state.activeCount > 0 ? (
        <Button variant="ghost" onClick={state.clear}>
          Clear filters
        </Button>
      ) : null}
    </div>
  );
}