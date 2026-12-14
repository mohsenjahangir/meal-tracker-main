import type { Meal } from "../types/meal";

export const MEAL_CATEGORIES = ["Breakfast", "Lunch", "Dinner", "Snack", "Dessert"] as const;
export const DAY_MS = 24 * 60 * 60 * 1000;

/** Local-calendar day key (YYYY-MM-DD). Unlike toDateString it is cheap to compare and sort. */
export function dayKey(value: Date | string): string {
  const date = typeof value === "string" ? new Date(value) : value;
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

const sumCalories = (meals: Meal[]) => meals.reduce((total, meal) => total + meal.calories, 0);

export type JournalStats = {
  calories: number;
  count: number;
  average: number;
  categories: number;
  streak: number;
  weekDays: number;
  weekCount: number;
  todayCalories: number;
  todayCount: number;
};

export function computeStats(meals: Meal[], now: Date = new Date()): JournalStats {
  const today = dayKey(now);
  const days = new Set(meals.map((meal) => dayKey(meal.createdAt)));

  // A streak is still alive if you logged yesterday but have not logged yet today.
  const cursor = new Date(now);
  if (!days.has(today)) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (days.has(dayKey(cursor)) && streak < 365) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  // Weeks start on Monday.
  const weekStart = new Date(now);
  weekStart.setHours(0, 0, 0, 0);
  weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));
  const weekMeals = meals.filter((meal) => new Date(meal.createdAt) >= weekStart);
  const todayMeals = meals.filter((meal) => dayKey(meal.createdAt) === today);
  const calories = sumCalories(meals);

  return {
    calories,
    count: meals.length,
    average: meals.length ? Math.round(calories / meals.length) : 0,
    categories: new Set(meals.map((meal) => meal.category)).size,
    streak,
    weekDays: new Set(weekMeals.map((meal) => dayKey(meal.createdAt))).size,
    weekCount: weekMeals.length,
    todayCalories: sumCalories(todayMeals),
    todayCount: todayMeals.length,
  };
}

export type DayTotal = { date: Date; key: string; total: number };

/** Calorie totals for the last `length` days, oldest first, ending today. */
export function lastDaysTotals(meals: Meal[], now: Date = new Date(), length = 7): DayTotal[] {
  const totals = new Map<string, number>();
  for (const meal of meals) {
    const key = dayKey(meal.createdAt);
    totals.set(key, (totals.get(key) ?? 0) + meal.calories);
  }
  return Array.from({ length }, (_, index) => {
    const date = new Date(now);
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (length - 1 - index));
    const key = dayKey(date);
    return { date, key, total: totals.get(key) ?? 0 };
  });
}

export function summariseWeek(days: DayTotal[]) {
  const total = days.reduce((sum, day) => sum + day.total, 0);
  const loggedDays = days.filter((day) => day.total > 0).length;
  return { total, loggedDays, average: loggedDays ? Math.round(total / loggedDays) : 0 };
}

/** Meal counts per category per day, in the same order as `days` and MEAL_CATEGORIES. */
export function categoryCountsByDay(meals: Meal[], days: DayTotal[]): number[][] {
  return days.map((day) => {
    const dayMeals = meals.filter((meal) => dayKey(meal.createdAt) === day.key);
    return MEAL_CATEGORIES.map(
      (category) => dayMeals.filter((meal) => meal.category.toLowerCase() === category.toLowerCase()).length,
    );
  });
}

export type MealSort = "newest" | "calories-low" | "calories-high" | "name";
export type MealPeriod = "all" | "today" | "week";
export type MealFilters = { search: string; category: string; sort: MealSort; period: MealPeriod };

export const defaultMealFilters: MealFilters = { search: "", category: "All meals", sort: "newest", period: "all" };

const sorters: Record<MealSort, (a: Meal, b: Meal) => number> = {
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  "calories-low": (a, b) => a.calories - b.calories,
  "calories-high": (a, b) => b.calories - a.calories,
  name: (a, b) => a.name.localeCompare(b.name),
};

export function filterMeals(meals: Meal[], filters: MealFilters, now: Date = new Date()): Meal[] {
  const needle = filters.search.trim().toLocaleLowerCase();
  const today = dayKey(now);
  const weekAgo = now.getTime() - 7 * DAY_MS;
  return meals
    .filter(
      (meal) =>
        meal.name.toLocaleLowerCase().includes(needle) &&
        (filters.category === "All meals" || meal.category === filters.category) &&
        (filters.period === "all" ||
          (filters.period === "today" && dayKey(meal.createdAt) === today) ||
          (filters.period === "week" && new Date(meal.createdAt).getTime() >= weekAgo)),
    )
    .sort(sorters[filters.sort]);
}

export type QuickAdd = { name: string; category: string; calories: number; count: number };

/** The user's most frequently logged identical meals, for one-tap re-logging. */
export function frequentMeals(meals: Meal[], limit = 3): QuickAdd[] {
  const grouped = new Map<string, QuickAdd>();
  for (const meal of meals) {
    const key = [meal.name, meal.category, meal.calories].join("|");
    const existing = grouped.get(key);
    if (existing) existing.count += 1;
    else grouped.set(key, { name: meal.name, category: meal.category, calories: meal.calories, count: 1 });
  }
  return [...grouped.values()].sort((a, b) => b.count - a.count).slice(0, limit);
}

/** RFC 4180 CSV. Also neutralises spreadsheet formula injection (=, +, -, @ prefixes). */
export function mealsToCsv(meals: Meal[]): string {
  const escape = (value: string) => {
    const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
    return `"${safe.replace(/"/g, '""')}"`;
  };
  const rows = [
    ["Meal", "Category", "Calories", "Logged at"],
    ...meals.map((meal) => [meal.name, meal.category, String(meal.calories), meal.createdAt]),
  ];
  return rows.map((row) => row.map(escape).join(",")).join("\n");
}

export const percentOf = (value: number, goal: number) => (goal > 0 ? Math.round((value / goal) * 100) : 0);
