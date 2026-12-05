import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Meal, MealInput } from "../types/meal";
import { markMealsActive, markMealsCleared, readMeals, writeMeals } from "../lib/mealStorage";

interface MealsContextValue {
  meals: Meal[];
  addMeal: (input: MealInput) => string | null;
  updateMeal: (id: string, input: MealInput) => string | null;
  deleteMeal: (id: string) => void;
  clearMeals: () => void;
}

const MealsContext = createContext<MealsContextValue | null>(null);

export function MealsProvider({ children }: { children: ReactNode }) {
  const [meals, setMeals] = useState<Meal[]>(readMeals);

  useEffect(() => {
    writeMeals(meals);
  }, [meals]);

  const validate = useCallback((input: MealInput, exceptId?: string): string | null => {
    const name = input.name.trim();
    const category = input.category.trim();
    if (!name) return "Enter a meal name.";
    if (!category) return "Choose a category.";
    if (!Number.isInteger(input.calories) || input.calories <= 0) return "Calories must be a positive whole number.";
    const duplicate = meals.some((meal) =>
      meal.id !== exceptId && meal.name.toLocaleLowerCase() === name.toLocaleLowerCase() &&
      meal.category.toLocaleLowerCase() === category.toLocaleLowerCase()
    );
    return duplicate ? "This meal already exists in that category." : null;
  }, [meals]);

  const addMeal = useCallback((input: MealInput) => {
    const error = validate(input);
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
  }, [validate]);

  const updateMeal = useCallback((id: string, input: MealInput) => {
    const error = validate(input, id);
    if (error) return error;
    setMeals((current) => current.map((meal) => meal.id === id ? {
      ...meal,
      name: input.name.trim(),
      category: input.category.trim(),
      calories: input.calories,
    } : meal));
    return null;
  }, [validate]);

  const deleteMeal = useCallback((id: string) => {
    setMeals((current) => current.filter((meal) => meal.id !== id));
  }, []);

  const clearMeals = useCallback(() => { markMealsCleared(); setMeals([]); }, []);

  const value = useMemo(() => ({ meals, addMeal, updateMeal, deleteMeal, clearMeals }),
    [meals, addMeal, updateMeal, deleteMeal, clearMeals]);

  return <MealsContext.Provider value={value}>{children}</MealsContext.Provider>;
}

export function useMeals() {
  const context = useContext(MealsContext);
  if (!context) throw new Error("useMeals must be used inside MealsProvider.");
  return context;
}
