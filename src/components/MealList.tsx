import { useMemo, useState } from "react";
import type { Meal, MealInput } from "../types/meal";
import { useRecipes } from "../hooks/useRecipes";
import MealItem from "./MealItem";

export default function MealList({ meals, onUpdate, onDelete, onClear, onRepeat }: {
  meals: Meal[];
  onUpdate: (id: string, input: MealInput) => string | null;
  onDelete: (id: string) => void;
  onClear: () => void;
  onRepeat: (meal: Meal) => void;
}) {
  const [search, setSearch] = useState("");
  const [recipeSearch, setRecipeSearch] = useState("");
  const [category, setCategory] = useState("All meals");
  const [sort, setSort] = useState("newest");
  const [period, setPeriod] = useState("all");
  const { recipes, isLoading, error, hasSearched } = useRecipes(recipeSearch);
  const categories = useMemo(() => ["All meals", ...Array.from(new Set(meals.map((meal) => meal.category))).sort()], [meals]);
  const filtered = useMemo(() => meals.filter((meal) =>
    meal.name.toLocaleLowerCase().includes(search.toLocaleLowerCase()) && (category === "All meals" || meal.category === category) &&
    (period === "all" || (period === "today" && new Date(meal.createdAt).toDateString() === new Date().toDateString()) || (period === "week" && new Date(meal.createdAt).getTime() >= Date.now() - 7 * 24 * 60 * 60 * 1000))
  ).sort((a, b) => sort === "calories-high" ? b.calories - a.calories : sort === "calories-low" ? a.calories - b.calories : sort === "name" ? a.name.localeCompare(b.name) : b.createdAt.localeCompare(a.createdAt)), [meals, search, category, sort, period]);

  return <section className="log-panel">
    <div className="section-heading"><div><span className="eyebrow">YOUR DAILY RECORD</span><h2>Food log <span className="count-pill">{filtered.length}</span></h2></div>{meals.length > 0 && <button className="text-button muted" type="button" onClick={onClear}>Clear log</button>}</div>
    <div className="toolbar">
      <label className="search-box"><span aria-hidden="true">⌕</span><input aria-label="Search meals" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search your food log..." />{search && <button className="search-clear" type="button" onClick={() => setSearch("")} aria-label="Clear meal search">×</button>}</label>
      <select aria-label="Filter by category" value={category} onChange={(event) => setCategory(event.target.value)}>{categories.map((item) => <option key={item}>{item}</option>)}</select>
      <select aria-label="Filter by date" value={period} onChange={(event) => setPeriod(event.target.value)}><option value="all">Any date</option><option value="today">Today</option><option value="week">Last 7 days</option></select>
      <select aria-label="Sort meals" value={sort} onChange={(event) => setSort(event.target.value)}><option value="newest">Newest first</option><option value="calories-low">Calories: low to high</option><option value="calories-high">Calories: high to low</option><option value="name">Name: A–Z</option></select>
    </div>
    <div className="recipe-search">
      <div><strong>Need a little inspiration?</strong><span>Search recipe ideas separately from your food log.</span></div>
      <label className="recipe-search-input"><span aria-hidden="true">✦</span><input aria-label="Search recipe ideas" value={recipeSearch} onChange={(event) => setRecipeSearch(event.target.value)} placeholder="Try “chicken”, “pasta” or “salad”..." />{recipeSearch && <button className="search-clear" type="button" onClick={() => setRecipeSearch("")} aria-label="Clear recipe search">×</button>}</label>
    </div>
    {recipeSearch.trim().length >= 2 && <div className="recipe-results"><div className="recipe-heading"><strong>Recipe ideas</strong><span>Powered by DummyJSON</span></div>{isLoading && <div className="recipe-skeleton-list" role="status" aria-label="Loading recipe ideas">{[1,2,3].map((item) => <div className="recipe-skeleton" key={item}><span/><i/><b/></div>)}</div>}{error && <p className="form-error">{error}</p>}{hasSearched && !isLoading && !error && recipes.length === 0 && <p className="subtle-message">No recipe suggestions found. Try another ingredient.</p>}{recipes.slice(0, 3).map((recipe) => <div className="recipe-suggestion" key={recipe.id}><span>{recipe.name}</span><small>{recipe.caloriesPerServing} kcal · {recipe.mealType.join(", ")}</small></div>)}</div>}
    {meals.some((meal) => meal.id.startsWith("sample-")) && <p className="subtle-message" role="note">Sample journal: these entries are examples, not your personal food log. Clear the log to start fresh.</p>}
    <div className="meal-list">{filtered.length ? filtered.map((meal) => <MealItem key={meal.id} meal={meal} onUpdate={onUpdate} onDelete={onDelete} onRepeat={onRepeat} />) : <div className="empty-state"><span aria-hidden="true">🥑</span><strong>{meals.length ? "No meals match your filters" : "Your food log is empty"}</strong><p>{meals.length ? "Try a different search or category." : "Add your first meal to start tracking your daily nutrition."}</p></div>}</div>
  </section>;
}
