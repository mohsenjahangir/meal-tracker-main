import { useCallback } from "react";
import { useLocalStorage } from "./useLocalStorage";

/**
 * A persisted numeric setting clamped to [min, max]. Stored as a plain number so values written by
 * earlier versions of the app (String(value)) keep working.
 */
export function useNumberSetting(key: string, fallback: number, min: number, max: number, integer = true) {
  const parse = useCallback(
    (raw: unknown) => (typeof raw === "number" && Number.isFinite(raw) && raw >= min && raw <= max && (!integer || Number.isInteger(raw)) ? raw : fallback),
    [min, max, fallback, integer],
  );
  const [value, setValue] = useLocalStorage<number>(key, fallback, parse);
  const set = useCallback(
    (next: number | ((current: number) => number)) =>
      setValue((current) => {
        const resolved = typeof next === "function" ? next(current) : next;
        return Math.min(max, Math.max(min, resolved));
      }),
    [setValue, min, max],
  );
  return [value, set] as const;
}
