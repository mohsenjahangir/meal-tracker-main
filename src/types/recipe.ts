export interface Recipe {
  id: number;
  name: string;
  caloriesPerServing: number;
  mealType: string[];
  image?: string;
}
