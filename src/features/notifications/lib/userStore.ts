import { useSyncExternalStore } from "react";

/**
 * Small store for settings that belong to one signed-in user and live in the browser.
 * Phase 10 replaces it with API calls. Every component that reads it updates when it changes.
 */
export function createUserStore<T>(prefix: string, defaults: () => T, parse: (raw: unknown) => T | null) {
  const cache = new Map<string, T>();
  const listeners = new Set<() => void>();

  const read = (userId: string): T => {
    const cached = cache.get(userId);
    if (cached !== undefined) return cached;
    let value: T | null = null;
    try {
      const raw = localStorage.getItem(`${prefix}:${userId}`);
      value = raw ? parse(JSON.parse(raw)) : null;
    } catch {
      value = null;
    }
    const result = value ?? defaults();
    cache.set(userId, result);
    return result;
  };

  const write = (userId: string, value: T) => {
    cache.set(userId, value);
    try {
      localStorage.setItem(`${prefix}:${userId}`, JSON.stringify(value));
    } catch {
      // Storage unavailable: the change lasts until the tab closes.
    }
    listeners.forEach((listener) => listener());
  };

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };

  const useValue = (userId: string): T => useSyncExternalStore(subscribe, () => read(userId));

  return { read, write, useValue };
}