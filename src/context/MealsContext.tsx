import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Meal, MealInput } from "../types/meal";
import { createDemoMeals, markMealsActive, markMealsCleared, readMeals, writeMeals } from "../lib/mealStorage";
import { validateMealInput } from "../lib/mealValidation";
import { MealsContext } from "./mealsContext";

export function MealsProvider({ children }: { children: ReactNode }) {
  const [meals, setMeals] = useState<Meal[]>(readMeals);

  // Persisting to localStorage synchronises React state with an external system, which is what effects are for.
  useEffect(() => {
    writeMeals(meals);
  }, [meals]);

  const addMeal = useCallback((input: MealInput) => {
    const error = validateMealInput(input);
    if (error) return error;
    const meal: Meal = {
      id: crypto.randomUUID(),
      name: input.name.trim(),
      category: input.category.trim(),
      calories: input.calories,
      createdAt: new Date().toISOString(),
    };
    markMealsActive();
    setMeals((current) => [meal, ...current]);
    return null;
  }, []);

  const updateMeal = useCallback((id: string, input: MealInput) => {
    const error = validateMealInput(input);
    if (error) return error;
    setMeals((current) =>
      current.map((meal) =>
        meal.id === id ? { ...meal, name: input.name.trim(), category: input.category.trim(), calories: input.calories } : meal,
      ),
    );
    return null;
  }, []);

  const deleteMeal = useCallback((id: string) => setMeals((current) => current.filter((meal) => meal.id !== id)), []);
  const clearMeals = useCallback(() => {
    markMealsCleared();
    setMeals([]);
  }, []);
  const loadDemoMeals = useCallback(() => {
    markMealsActive();
    setMeals(createDemoMeals());
  }, []);

  const value = useMemo(
    () => ({ meals, addMeal, updateMeal, deleteMeal, clearMeals, loadDemoMeals }),
    [meals, addMeal, updateMeal, deleteMeal, clearMeals, loadDemoMeals],
  );
  return <MealsContext.Provider value={value}>{children}</MealsContext.Provider>;
}
