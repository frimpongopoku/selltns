"use client";

import { useCallback, useSyncExternalStore } from "react";

// A yes/no remembered in this browser (localStorage), for per-person
// conveniences like "I've seen the tour". `null` until the browser has
// answered (server render, first hydration pass), so callers can render
// nothing instead of flashing the wrong state. Storage can be blocked
// (private mode), so every read and write is guarded.

const listeners = new Set<() => void>();

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

function readFlag(key: string, fallback: boolean): boolean {
  try {
    return window.localStorage.getItem(key) === "1";
  } catch {
    return fallback;
  }
}

export function useStoredFlag(key: string, { whenBlocked = false } = {}) {
  const value = useSyncExternalStore<boolean | null>(
    subscribe,
    () => readFlag(key, whenBlocked),
    () => null,
  );
  const set = useCallback(() => {
    try {
      window.localStorage.setItem(key, "1");
    } catch {
      // Not remembered; harmless.
    }
    listeners.forEach((l) => l());
  }, [key]);
  return [value, set] as const;
}
