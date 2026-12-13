import { useMemo, useState } from "react";
import AccountDialog from "./components/AccountDialog";
import GoalPanel from "./components/GoalPanel";
import HydrationPanel from "./components/HydrationPanel";
import MealForm from "./components/MealForm";
import MealList from "./components/MealList";
import MealMixExplorer from "./components/MealMixExplorer";
import MealRhythmHeatmap from "./components/MealRhythmHeatmap";
import QuickAddPanel from "./components/QuickAddPanel";
import StatsGrid from "./components/StatsGrid";
import WeeklyCalorieTrend from "./components/WeeklyCalorieTrend";
import WeeklyGoal from "./components/WeeklyGoal";
import { useMeals } from "./context/mealsContext";
import { describeUser, useAuth } from "./hooks/useAuth";
import { useDailyGoal } from "./hooks/useDailyGoal";
import { downloadFile } from "./lib/download";
import { computeStats, frequentMeals, mealsToCsv } from "./lib/nutrition";
import type { Meal } from "./types/meal";

export default function App() {
  const { meals, addMeal, updateMeal, deleteMeal, clearMeals, loadDemoMeals } = useMeals();
  const auth = useAuth();
  const [accountOpen, setAccountOpen] = useState(false);
  const [dailyGoal, setDailyGoal] = useDailyGoal();
  const [notice, setNotice] = useState("");

  const stats = useMemo(() => computeStats(meals), [meals]);
  const regulars = useMemo(() => frequentMeals(meals), [meals]);
  const isSample = meals.some((meal) => meal.id.startsWith("sample-"));

  const handleClearMeals = () => {
    if (meals.length && window.confirm("Delete every meal in your log? This cannot be undone.")) clearMeals();
  };
  const handleRepeatMeal = (meal: Meal) => {
    addMeal({ name: meal.name, category: meal.category, calories: meal.calories });
  };
  const downloadData = (format: "csv" | "json") => {
    const stamp = new Date().toISOString().slice(0, 10);
    if (format === "json") downloadFile(`nourish-${stamp}.json`, JSON.stringify(meals, null, 2), "application/json");
    else downloadFile(`nourish-${stamp}.csv`, mealsToCsv(meals), "text/csv;charset=utf-8");
  };
  const copySummary = async () => {
    const summary = `Nourish · ${new Date().toLocaleDateString()}\nCalories: ${stats.todayCalories} / ${dailyGoal} kcal\nMeals: ${stats.todayCount}`;
    try {
      await navigator.clipboard.writeText(summary);
      setNotice("Daily summary copied to your clipboard.");
    } catch {
      setNotice("Clipboard access is unavailable in this browser.");
    }
  };

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Nourish home"><span className="brand-mark">n.</span><span>NOURISH<small>PERSONAL FOOD JOURNAL</small></span></a>
        <div className="topbar-note"><span className="status-dot" /> {isSample ? "Sample journal · example data" : "Your data stays on this device"}</div>
        <button type="button" className="account-button" aria-haspopup="dialog" onClick={() => setAccountOpen(true)}>{auth.user ? describeUser(auth.user).displayName : "Log in / Sign up"}</button>
      </header>
      <section className="hero" id="top">
        <div>
          <span className="eyebrow">A LITTLE MORE MINDFUL, EVERY DAY</span>
          <h1>Make every meal<br /><em>count.</em></h1>
          <p>A calm, private space to record what you eat, understand your patterns, and build habits that feel sustainable.</p>
        </div>
        <div className="hero-art" aria-hidden="true"><div className="hero-circle circle-one" /><div className="hero-circle circle-two" /><span>🥑</span><small>GOOD FOOD<br />GOOD MOOD</small></div>
      </section>
      <StatsGrid stats={stats} />
      <WeeklyGoal stats={stats} />
      <QuickAddPanel items={regulars} onAdd={addMeal} />
      <MealMixExplorer meals={meals} />
      <MealRhythmHeatmap meals={meals} />
      <GoalPanel todayCalories={stats.todayCalories} todayCount={stats.todayCount} goal={dailyGoal} onGoalChange={setDailyGoal} />
      <div className="daily-insights">
        <div className="daily-insights-head"><strong>Daily tools</strong><button type="button" onClick={() => void copySummary()}>Copy today’s summary ↗</button></div>
        <div className="data-export-actions">
          <span>Export your food journal</span>
          <button type="button" onClick={() => downloadData("csv")} disabled={!meals.length}>Download CSV</button>
          <button type="button" onClick={() => downloadData("json")} disabled={!meals.length}>Download JSON</button>
          {meals.length === 0 && <button type="button" onClick={loadDemoMeals}>Load sample journal</button>}
        </div>
        <p role="status" className="subtle-message">{notice}</p>
      </div>
      <WeeklyCalorieTrend meals={meals} goal={dailyGoal} />
      <HydrationPanel />
      <div className="content-grid">
        <MealForm onAdd={addMeal} />
        <MealList meals={meals} onUpdate={updateMeal} onDelete={deleteMeal} onClear={handleClearMeals} onRepeat={handleRepeatMeal} onAdd={addMeal} />
      </div>
      {accountOpen && <AccountDialog auth={auth} onClose={() => setAccountOpen(false)} />}
      <footer className="footer"><span>© {new Date().getFullYear()} Nourish</span><span>Built with React · TypeScript · Supabase Auth</span></footer>
    </main>
  );
}
