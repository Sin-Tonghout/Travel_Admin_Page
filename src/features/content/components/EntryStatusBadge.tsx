import { CheckCircle2, CircleDashed } from "lucide-react";
import { statusLabels } from "@/features/content/lib/rules";
import { cn } from "@/lib/utils";
import type { PublishStatus } from "@/types/content";

/** Status is shown with an icon and text, never color alone. */
export function EntryStatusBadge({ status }: { status: PublishStatus }) {
  const published = status === "published";
  const Icon = published ? CheckCircle2 : CircleDashed;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold",
        published ? "border-transparent bg-primary text-primary-foreground" : "bg-surface-muted text-foreground-muted",
      )}
    >
      <Icon className="size-3" aria-hidden />
      {statusLabels[status]}
    </span>
  );
}