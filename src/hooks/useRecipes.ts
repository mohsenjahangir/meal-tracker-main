import { useEffect, useState } from "react";
import type { Recipe } from "../types/recipe";

interface RecipeResponse { recipes: Recipe[] }

function isRecipe(value: unknown): value is Recipe {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Record<string, unknown>;
  return typeof item.id === "number" && Number.isInteger(item.id) &&
    typeof item.name === "string" && item.name.trim().length > 0 &&
    typeof item.caloriesPerServing === "number" && Number.isFinite(item.caloriesPerServing) &&
    Array.isArray(item.mealType) && item.mealType.every((type) => typeof type === "string");
}

function isRecipeResponse(value: unknown): value is RecipeResponse {
  if (typeof value !== "object" || value === null || !("recipes" in value)) return false;
  const recipes = (value as { recipes: unknown }).recipes;
  return Array.isArray(recipes) && recipes.every(isRecipe);
}

export function useRecipes(searchTerm: string) {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    const query = searchTerm.trim();
    if (query.length < 2) {
      setRecipes([]);
      setError(null);
      setIsLoading(false);
      setHasSearched(false);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetch(`https://dummyjson.com/recipes/search?q=${encodeURIComponent(query)}`, { signal: controller.signal });
        if (!response.ok) throw new Error(`Recipe service returned ${response.status}.`);
        const payload: unknown = await response.json();
        if (!isRecipeResponse(payload)) throw new Error("The recipe service returned an unexpected response.");
        setRecipes(payload.recipes);
        setHasSearched(true);
      } catch (caught) {
        if (caught instanceof Error && caught.name === "AbortError") return;
        setError(caught instanceof Error ? caught.message : "Unable to search recipes right now.");
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }, 450);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [searchTerm]);

  return { recipes, isLoading, error, hasSearched };
}
