import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { markRead, prefsStore, readStore } from "@/features/notifications/lib/stores";
import { listNotifications } from "@/features/notifications/services/notificationService";
import { useCurrentUser } from "@/hooks/useAuth";
import { queryKeys } from "@/services/query-keys";
import type { Channel, FeedItem, NotificationKind } from "@/types/notification";

/** The signed-in person's feed: what their role may see, minus what they turned off, with read state. */
export function useNotifications() {
  const user = useCurrentUser();
  const readIds = readStore.useValue(user.id);
  const prefs = prefsStore.useValue(user.id);

  const query = useQuery({
    queryKey: queryKeys.notifications.feed(user.role),
    queryFn: () => listNotifications(user.role),
    refetchInterval: 15_000, // picks up bookings, payments and reviews made elsewhere in the admin
    placeholderData: keepPreviousData,
  });

  const items = useMemo<FeedItem[]>(() => {
    const read = new Set(readIds);
    return (query.data ?? []).filter((n) => prefs[n.kind].inApp).map((n) => ({ ...n, read: read.has(n.id) }));
  }, [query.data, readIds, prefs]);

  return {
    items,
    unread: items.filter((n) => !n.read).length,
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
    markRead: (ids: string[]) => markRead(user.id, ids),
    markAllRead: () =>
      markRead(
        user.id,
        items.filter((n) => !n.read).map((n) => n.id),
      ),
  };
}

export function usePrefs() {
  const user = useCurrentUser();
  const prefs = prefsStore.useValue(user.id);
  return {
    prefs,
    setPref: (kind: NotificationKind, channel: Channel, value: boolean) =>
      prefsStore.write(user.id, { ...prefs, [kind]: { ...prefs[kind], [channel]: value } }),
  };
}