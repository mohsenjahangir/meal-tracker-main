import { recipeResponseSchema, type Recipe } from "../types/recipe";

const BASE_URL = "https://dummyjson.com/recipes/search";

export class RecipeServiceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RecipeServiceError";
  }
}

/** Searches recipes. Throws RecipeServiceError with a user-facing message; AbortError passes through. */
export async function searchRecipes(query: string, signal?: AbortSignal): Promise<Recipe[]> {
  let response: Response;
  try {
    response = await fetch(`${BASE_URL}?q=${encodeURIComponent(query)}&limit=12`, { signal });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new RecipeServiceError("Could not reach the recipe service. Check your connection and try again.");
  }
  if (response.status === 429) throw new RecipeServiceError("The recipe service is busy. Wait a moment and try again.");
  if (!response.ok) throw new RecipeServiceError(`The recipe service is unavailable (${response.status}).`);

  const parsed = recipeResponseSchema.safeParse(await response.json().catch(() => null));
  if (!parsed.success) throw new RecipeServiceError("The recipe service returned an unexpected response.");
  return parsed.data.recipes;
}
