import { useMemo, useState } from "react";
import type { Meal } from "../types/meal";

const categories = [
  { name: "Breakfast", icon: "☀️", className: "breakfast" },
  { name: "Lunch", icon: "🥗", className: "lunch" },
  { name: "Dinner", icon: "🍲", className: "dinner" },
  { name: "Snack", icon: "🍎", className: "snack" },
  { name: "Dessert", icon: "🍓", className: "dessert" },
];

export default function MealMixExplorer({ meals }: { meals: Meal[] }) {
  const [selected, setSelected] = useState("All");
  const categoryStats = useMemo(() => categories.map((category) => {
    const entries = meals.filter((meal) => meal.category === category.name);
    return {
      ...category,
      count: entries.length,
      calories: entries.reduce((total, meal) => total + meal.calories, 0),
    };
  }), [meals]);

  const visibleMeals = selected === "All" ? meals : meals.filter((meal) => meal.category === selected);
  const visibleCalories = visibleMeals.reduce((total, meal) => total + meal.calories, 0);
  const share = meals.length ? Math.round((visibleMeals.length / meals.length) * 100) : 0;
  const activeCategory = categoryStats.find((category) => category.name === selected);

  return (
    <section className="meal-mix-panel" aria-labelledby="meal-mix-title">
      <div className="meal-mix-copy">
        <span className="eyebrow">INTERACTIVE DATA VIEW</span>
        <h2 id="meal-mix-title">Your meal mix, in 3D.</h2>
        <p>Explore how your food log is distributed across meal types. Select an orbit to inspect its entries.</p>
        <div className="meal-mix-metrics" aria-live="polite">
          <div>
            <strong>{visibleMeals.length}</strong>
            <span>{selected === "All" ? "meals in your log" : selected.toLowerCase() + " entries"}</span>
          </div>
          <div>
            <strong>{visibleCalories.toLocaleString()}</strong>
            <span>logged kcal</span>
          </div>
          <div>
            <strong>{share}%</strong>
            <span>of logged meals</span>
          </div>
        </div>
        <div className="meal-mix-preview" aria-live="polite">
          <div className="meal-mix-preview-heading">
            <strong>{selected === "All" ? "Latest entries" : selected + " entries"}</strong>
            <span>{visibleMeals.length} total</span>
          </div>
          {visibleMeals.length ? visibleMeals.slice(0, 3).map((meal) => (
            <div className="meal-mix-preview-row" key={meal.id}>
              <span>{meal.name}</span>
              <strong>{meal.calories.toLocaleString()} <small>kcal</small></strong>
            </div>
          )) : <p className="meal-mix-empty">{selected === "All" ? "No meals logged yet. Add your first meal to populate this view." : `No ${selected.toLowerCase()} entries yet. Add one to populate this view.`}</p>}
        </div>
        <div className="meal-mix-legend" aria-label="Filter by meal category">
          <button type="button" className={selected === "All" ? "is-selected" : ""} aria-pressed={selected === "All"} onClick={() => setSelected("All")}>All meals</button>
          {categoryStats.map((category) => (
            <button
              type="button"
              key={category.name}
              className={selected === category.name ? "is-selected" : ""}
              aria-pressed={selected === category.name}
              onClick={() => setSelected(category.name)}
            >
              <span aria-hidden="true">{category.icon}</span> {category.name}
            </button>
          ))}
        </div>
        <p className="meal-mix-note">This view reflects the entries you log; it does not estimate nutrients or judge your eating habits.</p>
      </div>

      <div className="meal-orbit-wrap">
        <div className="meal-orbit-scene" aria-label="Three-dimensional interactive meal category visualization">
          <div className="meal-orbit-glow" />
          <div className="meal-orbit-ring meal-orbit-ring--back" />
          <div className="meal-orbit-ring meal-orbit-ring--front" />
          <div className="meal-plate-3d" aria-hidden="true">
            <div className="meal-plate-rim">
              <div className="meal-plate-center">
                <span>N.</span>
                <small>MEAL<br />JOURNAL</small>
              </div>
            </div>
          </div>
          {categoryStats.map((category) => (
            <button
              type="button"
              key={category.name}
              className={`meal-orbit-node meal-orbit-node--${category.className} ${selected === category.name ? "is-active" : ""}`}
              aria-label={`Filter by ${category.name}: ${category.count} meals`}
              aria-pressed={selected === category.name}
              onClick={() => setSelected(selected === category.name ? "All" : category.name)}
            >
              <span className="meal-orbit-node-icon" aria-hidden="true">{category.icon}</span>
              <span className="meal-orbit-node-count">{category.count}</span>
              <span className="meal-orbit-node-label">{category.name}</span>
            </button>
          ))}
        </div>
        <div className="meal-orbit-caption">
          <span>{activeCategory ? activeCategory.name : "All categories"}</span>
          <strong>{activeCategory ? activeCategory.count : meals.length} <small>logged</small></strong>
        </div>
      </div>
    </section>
  );
}
