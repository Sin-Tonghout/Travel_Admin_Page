import { useSyncExternalStore } from "react";
import type { AppNotification, NotificationKind } from "@/types/notification";

// Events announced by the other modules while the app is running. It resets when the page reloads.
// Phase 10 replaces it with a real event stream from the backend.
let events: AppNotification[] = [];
const listeners = new Set<() => void>();

const MAX_EVENTS = 200;

export function emitNotification(input: { kind: NotificationKind; title: string; body: string; href: string }) {
  const event: AppNotification = {
    ...input,
    id: `evt:${Date.now()}:${Math.random().toString(36).slice(2, 7)}`,
    at: new Date().toISOString(),
  };
  events = [event, ...events].slice(0, MAX_EVENTS);
  listeners.forEach((listener) => listener());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** The announced events, newest first. The list only changes when a new event arrives. */
export function useEmittedNotifications(): AppNotification[] {
  return useSyncExternalStore(subscribe, () => events);
}