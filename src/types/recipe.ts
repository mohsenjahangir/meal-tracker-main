import { z } from "zod";

const stringList = z.array(z.string()).default([]);

/** Runtime schema for one DummyJSON recipe. Optional details default to empty, never to invented values. */
export const recipeSchema = z.object({
  id: z.number().int(),
  name: z.string().trim().min(1),
  caloriesPerServing: z.number().finite().nonnegative(),
  mealType: stringList,
  image: z.string().optional(),
  ingredients: stringList,
  instructions: stringList,
  prepTimeMinutes: z.number().finite().nonnegative().optional(),
  cookTimeMinutes: z.number().finite().nonnegative().optional(),
  servings: z.number().finite().positive().optional(),
  difficulty: z.string().optional(),
  cuisine: z.string().optional(),
});

export const recipeResponseSchema = z.object({ recipes: z.array(recipeSchema) });

export type Recipe = z.infer<typeof recipeSchema>;
