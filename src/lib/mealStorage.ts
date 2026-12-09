import type { Meal } from "../types/meal";

const STORAGE_KEY = "meal-tracker:meals:v1";
const CLEARED_KEY = "meal-tracker:demo-cleared:v1";

export function createDemoMeals(): Meal[] {
  const now = new Date();
  const todayAt = (hours: number, minutes: number) => {
    const date = new Date(now);
    date.setHours(hours, minutes, 0, 0);
    return date.toISOString();
  };
  const examples = [
    { id: "demo-oatmeal", name: "Greek yogurt & berry oats", category: "Breakfast", calories: 320, hours: 8, minutes: 15 },
    { id: "demo-lunch", name: "Grilled chicken quinoa bowl", category: "Lunch", calories: 540, hours: 12, minutes: 40 },
    { id: "demo-snack", name: "Apple & almond butter", category: "Snack", calories: 210, hours: 15, minutes: 10 },
    { id: "demo-dinner", name: "Salmon, rice & roasted greens", category: "Dinner", calories: 610, hours: 19, minutes: 0 },
  ];
  return examples.map((meal, index) => {
    const date = new Date(now);
    date.setDate(date.getDate() - (examples.length - index));
    date.setHours(meal.hours, meal.minutes, 0, 0);
    return { id: meal.id, name: meal.name, category: meal.category, calories: meal.calories, createdAt: date.toISOString() };
  });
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
      // Remove seeded examples from older builds while preserving user-created entries.
      return parsed.filter((meal) => !meal.id.startsWith("demo-"));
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
    return migrated.filter((meal) => !meal.id.startsWith("demo-"));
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
