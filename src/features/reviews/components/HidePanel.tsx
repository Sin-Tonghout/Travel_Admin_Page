import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label/Label";
import { Textarea } from "@/components/ui/textarea/Textarea";

interface Props {
  submitting: boolean;
  onSubmit: (reason: string) => void;
  onCancel: () => void;
}

export function HidePanel({ submitting, onSubmit, onCancel }: Props) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (reason.trim().length < 3) {
      setError("A reason is required.");
      return;
    }
    setError("");
    onSubmit(reason);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4 rounded-xl border border-border bg-surface p-5">
      <div>
        <h2 className="text-base font-semibold">Hide this review</h2>
        <p className="text-sm text-foreground-muted">
          Hidden reviews don't show on the website or count toward the average. You can approve it again later.
        </p>
      </div>
      <div>
        <Label htmlFor="hide-reason">Reason</Label>
        <Textarea
          id="hide-reason"
          rows={3}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          aria-invalid={!!error}
          aria-describedby={error ? "hide-reason-error" : undefined}
        />
        {error && (
          <p id="hide-reason-error" role="alert" className="mt-1 text-xs text-danger">
            {error}
          </p>
        )}
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" variant="destructive" loading={submitting}>
          Hide review
        </Button>
      </div>
    </form>
  );
}