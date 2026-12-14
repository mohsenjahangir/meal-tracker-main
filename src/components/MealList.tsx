import { useMemo, useState } from "react";
import type { Meal, MealInput } from "../types/meal";
import RecipePanel from "./RecipePanel";
import { defaultMealFilters, filterMeals, type MealFilters, type MealPeriod, type MealSort } from "../lib/nutrition";
import MealItem from "./MealItem";

export default function MealList({ meals, onUpdate, onDelete, onClear, onRepeat, onAdd }: {
  meals: Meal[];
  onUpdate: (id: string, input: MealInput) => string | null;
  onDelete: (id: string) => void;
  onClear: () => void;
  onRepeat: (meal: Meal) => void;
  onAdd: (input: MealInput) => string | null;
}) {
  const [filters, setFilters] = useState<MealFilters>(defaultMealFilters);
  const patch = (update: Partial<MealFilters>) => setFilters((current) => ({ ...current, ...update }));
  const categories = useMemo(() => ["All meals", ...Array.from(new Set(meals.map((meal) => meal.category))).sort()], [meals]);
  const filtered = useMemo(() => filterMeals(meals, filters), [meals, filters]);

  return <section className="log-panel">
    <div className="section-heading"><div><span className="eyebrow">YOUR DAILY RECORD</span><h2>Food log <span className="count-pill">{filtered.length}</span></h2></div>{meals.length > 0 && <button className="text-button muted" type="button" onClick={onClear}>Clear log</button>}</div>
    <div className="toolbar">
      <label className="search-box"><span aria-hidden="true">⌕</span><input aria-label="Search meals" value={filters.search} onChange={(event) => patch({ search: event.target.value })} placeholder="Search your food log..." />{filters.search && <button className="search-clear" type="button" onClick={() => patch({ search: "" })} aria-label="Clear meal search">×</button>}</label>
      <select aria-label="Filter by category" value={filters.category} onChange={(event) => patch({ category: event.target.value })}>{categories.map((item) => <option key={item}>{item}</option>)}</select>
      <select aria-label="Filter by date" value={filters.period} onChange={(event) => patch({ period: event.target.value as MealPeriod })}><option value="all">Any date</option><option value="today">Today</option><option value="week">Last 7 days</option></select>
      <select aria-label="Sort meals" value={filters.sort} onChange={(event) => patch({ sort: event.target.value as MealSort })}><option value="newest">Newest first</option><option value="calories-low">Calories: low to high</option><option value="calories-high">Calories: high to low</option><option value="name">Name: A–Z</option></select>
    </div>
    <RecipePanel onLog={onAdd} />
    {meals.some((meal) => meal.id.startsWith("sample-")) && <p className="subtle-message" role="note">Sample journal: these entries are examples, not your personal food log. Clear the log to start fresh.</p>}
    <div className="meal-list" aria-live="polite">{filtered.length ? filtered.map((meal) => <MealItem key={meal.id} meal={meal} onUpdate={onUpdate} onDelete={onDelete} onRepeat={onRepeat} />) : <div className="empty-state"><span aria-hidden="true">🥑</span><strong>{meals.length ? "No meals match your filters" : "Your food log is empty"}</strong><p>{meals.length ? "Try a different search or category." : "Add your first meal to start tracking your daily nutrition."}</p></div>}</div>
  </section>;
}
