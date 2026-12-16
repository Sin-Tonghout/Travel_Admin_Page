import { format } from "date-fns";
import { Link } from "react-router-dom";
import { EntryStatusBadge } from "@/features/content/components/EntryStatusBadge";
import type { ContentEntry } from "@/types/content";

export function EntryCard({ entry }: { entry: ContentEntry }) {
  return (
    <div className="space-y-2 rounded-lg border bg-surface p-4">
      <div className="flex items-start justify-between gap-3">
        <Link
          to={`/admin/content/${entry.id}`}
          onClick={(e) => e.stopPropagation()}
          className="rounded-sm font-semibold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-ring"
        >
          {entry.title}
        </Link>
        <EntryStatusBadge status={entry.status} />
      </div>
      {entry.excerpt ? <p className="line-clamp-2 text-sm text-foreground-muted">{entry.excerpt}</p> : null}
      <p className="text-xs text-foreground-muted">
        /{entry.slug} · Updated {format(new Date(entry.updatedAt), "d MMM yyyy")}
      </p>
    </div>
  );
}