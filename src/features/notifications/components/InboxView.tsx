import { formatDistanceToNow, parseISO } from "date-fns";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge/Badge";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState } from "@/components/ui/empty-state/EmptyState";
import { FilterBar } from "@/components/ui/filter-bar/FilterBar";
import { Select } from "@/components/ui/select/Select";
import { Skeleton } from "@/components/ui/skeleton/Skeleton";
import { useNotifications } from "@/features/notifications/hooks/useNotifications";
import { kindMeta } from "@/features/notifications/lib/meta";
import { kinds } from "@/features/notifications/lib/stores";
import { useCurrentUser } from "@/hooks/useAuth";
import { canAccess } from "@/lib/permissions";
import { cn } from "@/lib/utils";
import type { NotificationKind } from "@/types/notification";

const PAGE = 20;

export function InboxView() {
  const user = useCurrentUser();
  const { items, unread, isLoading, isError, refetch, markRead, markAllRead } = useNotifications();
  const [show, setShow] = useState<"all" | "unread">("all");
  const [kind, setKind] = useState<NotificationKind | "all">("all");
  const [limit, setLimit] = useState(PAGE);

  const allowedKinds = kinds.filter((k) => canAccess(user.role, kindMeta[k].module));
  const filtered = items.filter((n) => (show === "all" || !n.read) && (kind === "all" || n.kind === kind));
  const visible = filtered.slice(0, limit);
  const activeCount = (show !== "all" ? 1 : 0) + (kind !== "all" ? 1 : 0);

  if (isError) {
    return (
      <ErrorState
        title="We couldn't load your notifications"
        description="Check your connection and try again."
        onRetry={() => refetch()}
      />
    );
  }

  return (
    <div className="space-y-4">
      <FilterBar
        activeCount={activeCount}
        onClear={() => {
          setShow("all");
          setKind("all");
          setLimit(PAGE);
        }}
      >
        <div className="w-40">
          <Select
            value={show}
            onValueChange={(v) => {
              setShow(v as "all" | "unread");
              setLimit(PAGE);
            }}
            options={[
              { value: "all", label: "All" },
              { value: "unread", label: "Unread only" },
            ]}
          />
        </div>
        <div className="w-48">
          <Select
            value={kind}
            onValueChange={(v) => {
              setKind(v as NotificationKind | "all");
              setLimit(PAGE);
            }}
            options={[
              { value: "all", label: "All types" },
              ...allowedKinds.map((k) => ({ value: k, label: kindMeta[k].label })),
            ]}
          />
        </div>
      </FilterBar>

      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-foreground-muted" aria-live="polite">
          {unread === 0 ? "You're all caught up." : `${unread} unread`}
        </p>
        <Button size="sm" variant="outline" disabled={unread === 0} onClick={markAllRead}>
          Mark all as read
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <EmptyState
          title={activeCount > 0 ? "No notifications match" : "No notifications"}
          description={
            activeCount > 0
              ? "Try clearing the filters."
              : "New bookings, payments, reviews and more from the last 30 days appear here."
          }
        />
      ) : (
        <ul className="divide-y rounded-xl border bg-surface">
          {visible.map((n) => {
            const Icon = kindMeta[n.kind].icon;
            return (
              <li key={n.id}>
                <Link
                  to={n.href}
                  onClick={() => markRead([n.id])}
                  className="flex items-start gap-3 px-4 py-3 transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                >
                  <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className={cn("truncate text-sm", n.read ? "font-medium" : "font-bold")}>{n.title}</span>
                      {!n.read && <Badge variant="info">New</Badge>}
                    </span>
                    <span className="block text-sm text-foreground-muted">{n.body}</span>
                  </span>
                  <span className="shrink-0 text-xs text-foreground-muted">
                    {formatDistanceToNow(parseISO(n.at), { addSuffix: true })}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      {filtered.length > limit && (
        <div className="text-center">
          <Button variant="outline" onClick={() => setLimit((l) => l + PAGE)}>
            Show more
          </Button>
        </div>
      )}

      <p className="text-xs text-foreground-muted">
        Shows the last 30 days. Types you've turned off in Preferences don't appear here.
      </p>
    </div>
  );
}