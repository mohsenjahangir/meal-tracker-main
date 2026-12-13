import type { Recipe } from "../types/recipe";
import { MEAL_CATEGORIES } from "./nutrition";
import type { MealInput } from "../types/meal";

/** Picks the first recipe meal type that matches one of our categories; defaults to Dinner. */
export function categoryForRecipe(recipe: Recipe): string {
  for (const type of recipe.mealType) {
    const match = MEAL_CATEGORIES.find((category) => category.toLowerCase() === type.trim().toLowerCase());
    if (match) return match;
  }
  return "Dinner";
}

export function recipeToMealInput(recipe: Recipe): MealInput {
  return {
    name: recipe.name,
    category: categoryForRecipe(recipe),
    calories: Math.max(1, Math.round(recipe.caloriesPerServing)),
  };
}

export function totalMinutes(recipe: Recipe): number | null {
  const total = (recipe.prepTimeMinutes ?? 0) + (recipe.cookTimeMinutes ?? 0);
  return total > 0 ? total : null;
}
