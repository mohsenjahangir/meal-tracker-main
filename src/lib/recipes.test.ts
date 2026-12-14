import { describe, expect, it } from "vitest";
import { recipeSchema, type Recipe } from "../types/recipe";
import { categoryForRecipe, recipeToMealInput, totalMinutes } from "./recipes";

const make = (over: Partial<Recipe> = {}): Recipe => recipeSchema.parse({ id: 1, name: "Pasta", caloriesPerServing: 412.6, mealType: ["Dinner"], ...over });

describe("recipeSchema", () => {
  it("defaults optional lists to empty instead of inventing data", () => {
    const recipe = recipeSchema.parse({ id: 1, name: "X", caloriesPerServing: 10 });
    expect(recipe.ingredients).toEqual([]);
    expect(recipe.instructions).toEqual([]);
    expect(recipe.mealType).toEqual([]);
  });
  it("rejects malformed recipes", () => {
    expect(recipeSchema.safeParse({ id: "1", name: "X", caloriesPerServing: 10 }).success).toBe(false);
    expect(recipeSchema.safeParse({ id: 1, name: " ", caloriesPerServing: 10 }).success).toBe(false);
    expect(recipeSchema.safeParse({ id: 1, name: "X", caloriesPerServing: -5 }).success).toBe(false);
  });
});

describe("recipe helpers", () => {
  it("maps meal types onto journal categories case-insensitively", () => {
    expect(categoryForRecipe(make({ mealType: ["Side Dish", "lunch"] }))).toBe("Lunch");
    expect(categoryForRecipe(make({ mealType: [] }))).toBe("Dinner");
  });
  it("converts a recipe to a valid meal input with whole, positive calories", () => {
    expect(recipeToMealInput(make())).toEqual({ name: "Pasta", category: "Dinner", calories: 413 });
    expect(recipeToMealInput(make({ caloriesPerServing: 0 })).calories).toBe(1);
  });
  it("totals prep and cook time, or null when unknown", () => {
    expect(totalMinutes(make({ prepTimeMinutes: 10, cookTimeMinutes: 25 }))).toBe(35);
    expect(totalMinutes(make())).toBeNull();
  });
});
