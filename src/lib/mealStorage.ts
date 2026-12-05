import type { Meal } from "../types/meal";

const STORAGE_KEY = "meal-tracker:meals:v1";
const CLEARED_KEY = "meal-tracker:demo-cleared:v1";

function createDemoMeals(): Meal[] {
  const now = new Date();
  const todayAt = (hours: number, minutes: number) => {
    const date = new Date(now);
    date.setHours(hours, minutes, 0, 0);
    return date.toISOString();
  };
  return [
    { id: "demo-oatmeal", name: "Greek yogurt & berry oats", category: "Breakfast", calories: 320, createdAt: todayAt(8, 15) },
    { id: "demo-lunch", name: "Grilled chicken quinoa bowl", category: "Lunch", calories: 540, createdAt: todayAt(12, 40) },
    { id: "demo-snack", name: "Apple & almond butter", category: "Snack", calories: 210, createdAt: todayAt(15, 10) },
    { id: "demo-dinner", name: "Salmon, rice & roasted greens", category: "Dinner", calories: 610, createdAt: todayAt(19, 0) },
  ];
}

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
      if (ids.size !== parsed.length) return [];
      if (parsed.length === 0 && window.localStorage.getItem(CLEARED_KEY) !== "true") {
        return createDemoMeals();
      }
      return parsed;
    }

    // Migrate entries saved by the earlier portfolio version.
    const legacyRaw = window.localStorage.getItem("meals");
    if (!legacyRaw) return window.localStorage.getItem(CLEARED_KEY) === "true" ? [] : createDemoMeals();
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

export function markMealsCleared(): void {
  try { window.localStorage.setItem(CLEARED_KEY, "true"); } catch { /* Session-only fallback. */ }
}

export function markMealsActive(): void {
  try { window.localStorage.removeItem(CLEARED_KEY); } catch { /* Session-only fallback. */ }
}

export function writeMeals(meals: Meal[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(meals));
  } catch {
    // The app remains usable for the current session if storage is unavailable.
  }
}
