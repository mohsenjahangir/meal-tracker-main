import { describe, expect, it } from "vitest";
import type { Meal } from "../types/meal";
import {
  categoryCountsByDay,
  computeStats,
  dayKey,
  defaultMealFilters,
  filterMeals,
  frequentMeals,
  lastDaysTotals,
  mealsToCsv,
  percentOf,
  summariseWeek,
} from "./nutrition";

// Wednesday 2026-03-11, midday local time.
const NOW = new Date(2026, 2, 11, 12, 0, 0);
const at = (daysAgo: number, hour = 9) => new Date(2026, 2, 11 - daysAgo, hour, 0, 0).toISOString();
const meal = (id: string, daysAgo: number, calories: number, category = "Lunch", name = `Meal ${id}`): Meal => ({
  id,
  name,
  category,
  calories,
  createdAt: at(daysAgo),
});

describe("dayKey", () => {
  it("formats local dates with zero padding", () => {
    expect(dayKey(new Date(2026, 0, 5))).toBe("2026-01-05");
    expect(dayKey(new Date(2026, 11, 31, 23, 59))).toBe("2026-12-31");
  });
});

describe("computeStats", () => {
  it("handles an empty journal", () => {
    expect(computeStats([], NOW)).toMatchObject({ count: 0, calories: 0, average: 0, streak: 0, todayCalories: 0 });
  });

  it("totals today's calories separately from all-time", () => {
    const meals = [meal("a", 0, 400), meal("b", 0, 300), meal("c", 3, 500)];
    const stats = computeStats(meals, NOW);
    expect(stats).toMatchObject({ calories: 1200, count: 3, average: 400, todayCalories: 700, todayCount: 2 });
  });

  it("counts a streak ending today", () => {
    expect(computeStats([meal("a", 0, 1), meal("b", 1, 1), meal("c", 2, 1), meal("d", 4, 1)], NOW).streak).toBe(3);
  });

  it("keeps the streak alive when yesterday was logged but today is not yet", () => {
    expect(computeStats([meal("a", 1, 1), meal("b", 2, 1)], NOW).streak).toBe(2);
  });

  it("resets the streak after a gap", () => {
    expect(computeStats([meal("a", 2, 1)], NOW).streak).toBe(0);
  });

  it("counts logged days since Monday for the weekly goal", () => {
    // NOW is Wednesday, so this week is Mon(2 days ago)..Wed. 3 days ago is last Sunday.
    const stats = computeStats([meal("a", 0, 1), meal("b", 2, 1), meal("c", 2, 1), meal("d", 3, 1)], NOW);
    expect(stats.weekDays).toBe(2);
    expect(stats.weekCount).toBe(3);
  });
});

describe("weekly totals", () => {
  it("returns seven days ending today with zeros for empty days", () => {
    const days = lastDaysTotals([meal("a", 0, 250), meal("b", 0, 150), meal("c", 6, 500), meal("old", 9, 999)], NOW);
    expect(days).toHaveLength(7);
    expect(days[6].total).toBe(400);
    expect(days[0].total).toBe(500);
    expect(days.slice(1, 6).every((d) => d.total === 0)).toBe(true);
    expect(days[6].key).toBe("2026-03-11");
  });

  it("summarises totals and averages only logged days", () => {
    const summary = summariseWeek(lastDaysTotals([meal("a", 0, 300), meal("b", 1, 500)], NOW));
    expect(summary).toEqual({ total: 800, loggedDays: 2, average: 400 });
  });

  it("builds a category-by-day grid", () => {
    const days = lastDaysTotals([], NOW);
    const grid = categoryCountsByDay([meal("a", 0, 1, "Breakfast"), meal("b", 0, 1, "breakfast"), meal("c", 0, 1, "Dinner")], days);
    expect(grid[6]).toEqual([2, 0, 1, 0, 0]);
    expect(grid[0]).toEqual([0, 0, 0, 0, 0]);
  });
});

describe("filterMeals", () => {
  const meals = [
    meal("a", 0, 600, "Dinner", "Salmon bowl"),
    meal("b", 2, 200, "Snack", "Apple"),
    meal("c", 10, 400, "Lunch", "Chicken salad"),
  ];

  it("returns everything newest-first by default", () => {
    expect(filterMeals(meals, defaultMealFilters, NOW).map((m) => m.id)).toEqual(["a", "b", "c"]);
  });
  it("searches names case-insensitively and trims", () => {
    expect(filterMeals(meals, { ...defaultMealFilters, search: "  SALAD " }, NOW).map((m) => m.id)).toEqual(["c"]);
  });
  it("filters by category and period", () => {
    expect(filterMeals(meals, { ...defaultMealFilters, category: "Snack" }, NOW).map((m) => m.id)).toEqual(["b"]);
    expect(filterMeals(meals, { ...defaultMealFilters, period: "today" }, NOW).map((m) => m.id)).toEqual(["a"]);
    expect(filterMeals(meals, { ...defaultMealFilters, period: "week" }, NOW).map((m) => m.id)).toEqual(["a", "b"]);
  });
  it("sorts by calories and name without mutating input", () => {
    const copy = [...meals];
    expect(filterMeals(meals, { ...defaultMealFilters, sort: "calories-high" }, NOW).map((m) => m.id)).toEqual(["a", "c", "b"]);
    expect(filterMeals(meals, { ...defaultMealFilters, sort: "calories-low" }, NOW).map((m) => m.id)).toEqual(["b", "c", "a"]);
    expect(filterMeals(meals, { ...defaultMealFilters, sort: "name" }, NOW).map((m) => m.name)).toEqual(["Apple", "Chicken salad", "Salmon bowl"]);
    expect(meals).toEqual(copy);
  });
});

describe("frequentMeals", () => {
  it("ranks identical meals by how often they were logged", () => {
    const meals = [
      meal("1", 0, 300, "Breakfast", "Oats"),
      meal("2", 1, 300, "Breakfast", "Oats"),
      meal("3", 2, 300, "Breakfast", "Oats"),
      meal("4", 0, 500, "Lunch", "Bowl"),
    ];
    const result = frequentMeals(meals, 2);
    expect(result[0]).toMatchObject({ name: "Oats", count: 3 });
    expect(result).toHaveLength(2);
  });
});

describe("mealsToCsv", () => {
  it("quotes values and escapes embedded quotes", () => {
    const csv = mealsToCsv([{ ...meal("a", 0, 100), name: 'Say "cheese", please' }]);
    expect(csv.split("\n")[1]).toContain('"Say ""cheese"", please"');
  });
  it("neutralises spreadsheet formula injection", () => {
    const csv = mealsToCsv([{ ...meal("a", 0, 100), name: "=HYPERLINK(\"http://evil\")" }]);
    expect(csv.split("\n")[1].startsWith("\"'=")).toBe(true);
  });
});

describe("percentOf", () => {
  it("rounds and guards against a zero goal", () => {
    expect(percentOf(1, 3)).toBe(33);
    expect(percentOf(10, 0)).toBe(0);
  });
});
