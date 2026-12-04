import { useMemo } from "react";
import MealForm from "./components/MealForm";
import MealList from "./components/MealList";
import { useMeals } from "./context/MealsContext";

function StatCard({ label, value, suffix, icon }: { label: string; value: string; suffix?: string; icon: string }) {
  return <article className="stat-card"><span className="stat-icon" aria-hidden="true">{icon}</span><div><span className="stat-label">{label}</span><strong>{value}<small>{suffix}</small></strong></div></article>;
}

export default function App() {
  const { meals, addMeal, updateMeal, deleteMeal, clearMeals } = useMeals();
  const stats = useMemo(() => {
    const calories = meals.reduce((total, meal) => total + meal.calories, 0);
    return {
      calories,
      count: meals.length,
      average: meals.length ? Math.round(calories / meals.length) : 0,
      categories: new Set(meals.map((meal) => meal.category)).size,
    };
  }, [meals]);

  const handleClearMeals = () => {
    if (meals.length && window.confirm("Delete every meal in your log? This cannot be undone.")) {
      clearMeals();
    }
  };

  return <main className="app-shell">
    <header className="topbar">
      <a className="brand" href="#top" aria-label="Nourish home">
        <span className="brand-mark">n.</span><span>NOURISH<small>PERSONAL FOOD JOURNAL</small></span>
      </a>
      <div className="topbar-note"><span className="status-dot" /> Your data stays on this device</div>
    </header>
    <section className="hero" id="top">
      <div>
        <span className="eyebrow">A LITTLE MORE MINDFUL, EVERY DAY</span>
        <h1>Make every meal<br/><em>count.</em></h1>
        <p>A simple space to keep track of what you eat, understand your habits, and make informed choices.</p>
      </div>
      <div className="hero-art" aria-hidden="true">
        <div className="hero-circle circle-one"/><div className="hero-circle circle-two"/>
        <span>🥑</span><small>GOOD FOOD<br/>GOOD MOOD</small>
      </div>
    </section>
    <section className="stats-grid" aria-label="Nutrition summary">
      <StatCard label="Meals logged" value={String(stats.count)} icon="🍽️"/>
      <StatCard label="Total calories" value={stats.calories.toLocaleString()} suffix="kcal" icon="⚡"/>
      <StatCard label="Average per meal" value={String(stats.average)} suffix="kcal" icon="◉"/>
      <StatCard label="Categories" value={String(stats.categories)} icon="✳"/>
    </section>
    <div className="content-grid">
      <MealForm onAdd={addMeal}/>
      <section className="log-section" aria-label="Meal history">
        <div className="log-toolbar">
          <div><span className="eyebrow">YOUR FOOD JOURNAL</span><h2 className="log-title">Recent meals <span className="count-pill">{stats.count}</span></h2></div>
          {stats.count > 0 && <button className="text-button muted" type="button" onClick={handleClearMeals}>Clear log</button>}
        </div>
        <MealList meals={meals} onUpdate={updateMeal} onDelete={deleteMeal}/>
      </section>
    </div>
    <footer className="footer">
      <span>© {new Date().getFullYear()} Nourish</span>
      <span>Built with React · TypeScript · Local Storage</span>
    </footer>
  </main>;
}
