import { format, parseISO } from "date-fns";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label/Label";
import { Textarea } from "@/components/ui/textarea/Textarea";
import type { Review } from "@/types/review";

interface Props {
  review: Review;
  saving: boolean;
  removing: boolean;
  onSave: (text: string) => void;
  onRemove: () => void;
}

const MAX = 1000;

export function ReplyForm({ review, saving, removing, onSave, onRemove }: Props) {
  const [text, setText] = useState(review.reply?.text ?? "");
  const [error, setError] = useState("");
  const canReply = review.status === "approved";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (trimmed.length < 3) return setError("Write a reply of at least 3 characters.");
    if (trimmed.length > MAX) return setError(`Replies can be up to ${MAX} characters.`);
    setError("");
    onSave(trimmed);
  };

  return (
    <section className="rounded-xl border border-border bg-surface p-5">
      <h2 className="text-base font-semibold">Public reply</h2>

      {!canReply ? (
        <p className="mt-2 text-sm text-foreground-muted">Approve this review to reply to it publicly.</p>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="mt-3 space-y-3">
          {review.reply && (
            <p className="text-xs text-foreground-muted">
              Posted {format(parseISO(review.reply.at), "MMM d, yyyy")} by {review.reply.actor}
            </p>
          )}
          <div>
            <Label htmlFor="reply-text">Reply as the company</Label>
            <Textarea
              id="reply-text"
              rows={4}
              value={text}
              onChange={(e) => setText(e.target.value)}
              aria-invalid={!!error}
              aria-describedby={error ? "reply-error" : undefined}
            />
            <div className="mt-1 flex items-start justify-between gap-3 text-xs">
              {error ? (
                <p id="reply-error" role="alert" className="text-danger">
                  {error}
                </p>
              ) : (
                <span />
              )}
              <span className="tabular-nums text-foreground-muted">
                {text.length}/{MAX}
              </span>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            {review.reply && (
              <Button type="button" variant="outline" onClick={onRemove} loading={removing} disabled={saving}>
                Remove reply
              </Button>
            )}
            <Button type="submit" loading={saving} disabled={removing}>
              {review.reply ? "Update reply" : "Post reply"}
            </Button>
          </div>
        </form>
      )}
    </section>
  );
}