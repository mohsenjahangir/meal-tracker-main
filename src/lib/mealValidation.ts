import type { MealInput } from "../types/meal";

export const MAX_CALORIES = 10_000;
export const MAX_NAME_LENGTH = 70;

/** Returns a user-facing message, or null when the input is a valid meal. */
export function validateMealInput(input: MealInput): string | null {
  const name = input.name.trim();
  if (!name) return "Enter a meal name.";
  if (name.length > MAX_NAME_LENGTH) return `Keep the meal name under ${MAX_NAME_LENGTH} characters.`;
  if (!input.category.trim()) return "Choose a category.";
  if (!Number.isInteger(input.calories) || input.calories <= 0) return "Calories must be a positive whole number.";
  if (input.calories > MAX_CALORIES) return `Calories must be ${MAX_CALORIES.toLocaleString()} or fewer.`;
  return null;
}
