
import { useCallback, useMemo, useSyncExternalStore } from "react";

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function readRaw(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

/**
 * Persisted state backed by localStorage using useSyncExternalStore, so values are
 * hydration-safe (server and first client render use `fallback`) and update across tabs.
 * `parse` must validate untrusted JSON and return a value of type T.
 */
export function useLocalStorage<T>(
  key: string,
  fallback: T,
  parse: (raw: unknown) => T,
): [T, (next: T | ((current: T) => T)) => void] {
  const raw = useSyncExternalStore(
    subscribe,
    () => readRaw(key),
    () => null,
  );

  const value = useMemo(() => {
    if (raw === null) return fallback;
    try {
      return parse(JSON.parse(raw));
    } catch {
      return fallback;
    }
    // `fallback` and `parse` are expected to be stable references.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [raw]);

  const setValue = useCallback(
    (next: T | ((current: T) => T)) => {
      const current = (() => {
        const stored = readRaw(key);
        if (stored === null) return fallback;
        try {
          return parse(JSON.parse(stored));
        } catch {
          return fallback;
        }
      })();
      const resolved = typeof next === "function" ? (next as (c: T) => T)(current) : next;
      try {
        window.localStorage.setItem(key, JSON.stringify(resolved));
      } catch {
        // Storage can be blocked (private mode); state simply will not persist.
      }
      listeners.forEach((listener) => listener());
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key],
  );

  return [value, setValue];
}

export function parseStringArray(raw: unknown, allowed?: ReadonlySet<string>): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (item): item is string => typeof item === "string" && (!allowed || allowed.has(item)),
  );
}
