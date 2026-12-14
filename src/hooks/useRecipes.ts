import { useEffect, useReducer } from "react";
import { RecipeServiceError, searchRecipes } from "../services/recipes";
import type { Recipe } from "../types/recipe";
import { useDebouncedValue } from "./useDebouncedValue";

export const MIN_RECIPE_QUERY = 2;

type State = { query: string; attempt: number; recipes: Recipe[]; error: string | null; settled: boolean };
type Action =
  | { type: "success"; query: string; attempt: number; recipes: Recipe[] }
  | { type: "failure"; query: string; attempt: number; error: string };

const initial: State = { query: "", attempt: 0, recipes: [], error: null, settled: false };

function reducer(_: State, action: Action): State {
  return action.type === "success"
    ? { query: action.query, attempt: action.attempt, recipes: action.recipes, error: null, settled: true }
    : { query: action.query, attempt: action.attempt, recipes: [], error: action.error, settled: true };
}

/**
 * Debounced, cancellable recipe search. "Loading" is derived (a settled result exists only for an
 * older query), so no state is set synchronously inside the effect and stale responses are impossible.
 */
export function useRecipes(searchTerm: string, attempt = 0, delayMs = 450) {
  const query = useDebouncedValue(searchTerm.trim(), delayMs);
  const [state, dispatch] = useReducer(reducer, initial);
  const active = query.length >= MIN_RECIPE_QUERY;

  useEffect(() => {
    if (!active) return;
    const controller = new AbortController();
    searchRecipes(query, controller.signal)
      .then((recipes) => dispatch({ type: "success", query, attempt, recipes }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const message = error instanceof RecipeServiceError ? error.message : "Unable to search recipes right now.";
        dispatch({ type: "failure", query, attempt, error: message });
      });
    return () => controller.abort();
  }, [active, query, attempt]);

  const isCurrent = active && state.settled && state.query === query && state.attempt === attempt;
  const pendingTyping = searchTerm.trim() !== query && searchTerm.trim().length >= MIN_RECIPE_QUERY;
  return {
    recipes: isCurrent ? state.recipes : [],
    error: isCurrent ? state.error : null,
    isLoading: (active && !isCurrent) || pendingTyping,
    hasSearched: isCurrent && state.error === null,
  };
}
