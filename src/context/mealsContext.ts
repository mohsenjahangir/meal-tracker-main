import { createContext, useContext } from "react";
import type { Meal, MealInput } from "../types/meal";

export interface MealsContextValue {
  meals: Meal[];
  addMeal: (input: MealInput) => string | null;
  updateMeal: (id: string, input: MealInput) => string | null;
  deleteMeal: (id: string) => void;
  clearMeals: () => void;
  loadDemoMeals: () => void;
}

export const MealsContext = createContext<MealsContextValue | null>(null);

export function useMeals() {
  const context = useContext(MealsContext);
  if (!context) throw new Error("useMeals must be used inside MealsProvider.");
  return context;
}
