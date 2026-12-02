export interface Meal {
  id: string;
  name: string;
  category: string;
  calories: number;
  createdAt: string;
}

export type MealInput = Pick<Meal, "name" | "category" | "calories">;
