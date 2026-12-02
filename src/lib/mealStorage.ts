import type { Meal } from "../types/meal";

const STORAGE_KEY = "meal-tracker:meals:v1";

function isMeal(value: unknown): value is Meal {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === "string" && item.id.length > 0 &&
    typeof item.name === "string" && item.name.trim().length > 0 &&
    typeof item.category === "string" && item.category.trim().length > 0 &&
    typeof item.calories === "number" && Number.isInteger(item.calories) && item.calories > 0 &&
    typeof item.createdAt === "string"
  );
}

export function readMeals(): Meal[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed) || !parsed.every(isMeal)) return [];
      const ids = new Set(parsed.map((meal) => meal.id));
      return ids.size === parsed.length ? parsed : [];
    }

    // Migrate entries saved by the earlier portfolio version.
    const legacyRaw = window.localStorage.getItem("meals");
    if (!legacyRaw) return [];
    const legacy: unknown = JSON.parse(legacyRaw);
    if (!Array.isArray(legacy)) return [];
    const migrated = legacy.flatMap((entry): Meal[] => {
      if (typeof entry !== "object" || entry === null) return [];
      const item = entry as Record<string, unknown>;
      if (typeof item.name !== "string" || !item.name.trim() ||
          typeof item.category !== "string" || !item.category.trim() ||
          typeof item.calories !== "number" || !Number.isInteger(item.calories) || item.calories <= 0) return [];
      return [{ id: String(item.id ?? crypto.randomUUID()), name: item.name.trim(),
        category: item.category.trim(), calories: item.calories, createdAt: new Date().toISOString() }];
    });
    return migrated;
  } catch {
    return [];
  }
}

export function writeMeals(meals: Meal[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(meals));
  } catch {
    // The app remains usable for the current session if storage is unavailable.
  }
}
