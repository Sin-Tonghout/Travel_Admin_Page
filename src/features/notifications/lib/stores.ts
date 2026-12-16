import { createUserStore } from "@/features/notifications/lib/userStore";
import type { NotificationKind, NotificationPrefs } from "@/types/notification";

export const kinds: NotificationKind[] = [
  "booking",
  "payment",
  "review",
  "promotion",
  "supplier",
  "tour",
  "customer",
  "staff",
  "availability",
];

export const defaultPrefs = (): NotificationPrefs => ({
  booking: { inApp: true, email: true },
  payment: { inApp: true, email: true },
  review: { inApp: true, email: false },
  promotion: { inApp: true, email: false },
  supplier: { inApp: true, email: false },
  tour: { inApp: true, email: false },
  customer: { inApp: true, email: false },
  staff: { inApp: true, email: false },
  availability: { inApp: true, email: false },
  content: { inApp: true, email: false },
});
function parsePrefs(raw: unknown): NotificationPrefs | null {
  if (!raw || typeof raw !== "object") return null;
  const prefs = defaultPrefs();
  for (const kind of kinds) {
    const saved = (raw as Record<string, unknown>)[kind] as { inApp?: unknown; email?: unknown } | undefined;
    if (saved && typeof saved.inApp === "boolean") prefs[kind].inApp = saved.inApp;
    if (saved && typeof saved.email === "boolean") prefs[kind].email = saved.email;
  }
  return prefs;
}

export const prefsStore = createUserStore<NotificationPrefs>(
  "travel-admin-notification-prefs",
  defaultPrefs,
  parsePrefs,
);

const MAX_READ = 500;

function parseRead(raw: unknown): string[] | null {
  return Array.isArray(raw) ? raw.filter((x): x is string => typeof x === "string").slice(-MAX_READ) : null;
}

/** Ids of the notifications this user has read. */
export const readStore = createUserStore<string[]>("travel-admin-notifications-read", () => [], parseRead);

export function markRead(userId: string, ids: string[]) {
  const current = readStore.read(userId);
  const known = new Set(current);
  const fresh = ids.filter((id) => !known.has(id));
  if (fresh.length === 0) return;
  readStore.write(userId, [...current, ...fresh].slice(-MAX_READ));
}