import { describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { MealsProvider } from "./MealsContext";
import { useMeals } from "./mealsContext";

const wrapper = ({ children }: { children: ReactNode }) => <MealsProvider>{children}</MealsProvider>;

describe("MealsProvider", () => {
  it("adds, edits, deletes and clears meals, and persists them", () => {
    const { result } = renderHook(() => useMeals(), { wrapper });
    expect(result.current.meals).toEqual([]);

    act(() => { expect(result.current.addMeal({ name: "  Soup ", category: "Lunch", calories: 250 })).toBeNull(); });
    expect(result.current.meals[0]).toMatchObject({ name: "Soup", calories: 250 });
    const id = result.current.meals[0].id;

    act(() => { expect(result.current.updateMeal(id, { name: "Big soup", category: "Lunch", calories: 400 })).toBeNull(); });
    expect(result.current.meals[0]).toMatchObject({ name: "Big soup", calories: 400 });
    expect(JSON.parse(window.localStorage.getItem("meal-tracker:meals:v1") ?? "[]")).toHaveLength(1);

    act(() => result.current.deleteMeal(id));
    expect(result.current.meals).toHaveLength(0);

    act(() => { result.current.addMeal({ name: "A", category: "Snack", calories: 1 }); });
    act(() => result.current.clearMeals());
    expect(result.current.meals).toHaveLength(0);
  });

  it("rejects invalid input without changing state", () => {
    const { result } = renderHook(() => useMeals(), { wrapper });
    act(() => { expect(result.current.addMeal({ name: "", category: "Lunch", calories: 100 })).toMatch(/meal name/); });
    act(() => { expect(result.current.addMeal({ name: "X", category: "Lunch", calories: -1 })).toMatch(/whole number/); });
    expect(result.current.meals).toHaveLength(0);
  });

  it("restores saved meals on the next mount and ignores corrupted storage", () => {
    window.localStorage.setItem("meal-tracker:meals:v1", JSON.stringify([{ id: "1", name: "Eggs", category: "Breakfast", calories: 200, createdAt: new Date().toISOString() }]));
    expect(renderHook(() => useMeals(), { wrapper }).result.current.meals).toHaveLength(1);
    window.localStorage.setItem("meal-tracker:meals:v1", "{not json");
    expect(renderHook(() => useMeals(), { wrapper }).result.current.meals).toEqual([]);
  });
});
