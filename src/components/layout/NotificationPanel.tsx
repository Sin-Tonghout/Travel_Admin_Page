import { Bell } from "lucide-react";
import { formatDistanceToNow, parseISO } from "date-fns";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge/Badge";
import { Button, IconButton } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover/Popover";
import { Skeleton } from "@/components/ui/skeleton/Skeleton";
import { useNotifications } from "@/features/notifications/hooks/useNotifications";
import { kindMeta } from "@/features/notifications/lib/meta";
import { cn } from "@/lib/utils";

const LATEST = 8;

export function NotificationPanel() {
  const [open, setOpen] = useState(false);
  const { items, unread, isLoading, markRead, markAllRead } = useNotifications();
  const latest = items.slice(0, LATEST);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <IconButton
          label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
          variant="ghost"
          icon={
            <span className="relative inline-flex">
              <Bell className="size-5" />
              {unread > 0 && (
                <span
                  aria-hidden
                  className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold text-danger-foreground"
                >
                  {unread > 99 ? "99+" : unread}
                </span>
              )}
            </span>
          }
        />
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[22rem] max-w-[calc(100vw-2rem)] p-0">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <p className="text-sm font-semibold">Notifications</p>
          <Button size="xs" variant="ghost" disabled={unread === 0} onClick={markAllRead}>
            Mark all as read
          </Button>
        </div>

        {isLoading ? (
          <div className="space-y-2 p-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : latest.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-foreground-muted">You're all caught up.</p>
        ) : (
          <ul className="max-h-80 divide-y overflow-y-auto">
            {latest.map((n) => {
              const Icon = kindMeta[n.kind].icon;
              return (
                <li key={n.id}>
                  <Link
                    to={n.href}
                    onClick={() => {
                      markRead([n.id]);
                      setOpen(false);
                    }}
                    className="flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                  >
                    <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className={cn("truncate text-sm", n.read ? "font-medium" : "font-bold")}>{n.title}</span>
                        {!n.read && <Badge variant="info">New</Badge>}
                      </span>
                      <span className="block text-sm text-foreground-muted">{n.body}</span>
                      <span className="block text-xs text-foreground-muted">
                        {formatDistanceToNow(parseISO(n.at), { addSuffix: true })}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}

        <div className="border-t p-2">
          <Link
            to="/admin/notifications"
            onClick={() => setOpen(false)}
            className="block rounded-md px-3 py-2 text-center text-sm font-semibold text-primary transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-ring"
          >
            View all notifications
          </Link>
        </div>
      </PopoverContent>
    </Popover>
  );
}