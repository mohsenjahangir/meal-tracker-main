import { useMemo } from "react";
import type { Meal } from "../types/meal";

const categories = ["Breakfast", "Lunch", "Dinner", "Snack", "Dessert"];

export default function MealRhythmHeatmap({ meals }: { meals: Meal[] }) {
  const days = useMemo(() => Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));
    return date;
  }), []);
  const counts = useMemo(() => days.map((day) => {
    const key = day.toDateString();
    const dayMeals = meals.filter((meal) => new Date(meal.createdAt).toDateString() === key);
    return categories.map((category) => dayMeals.filter((meal) => meal.category.toLowerCase() === category.toLowerCase()).length);
  }), [days, meals]);
  const total = counts.flat().reduce((sum, count) => sum + count, 0);
  const max = Math.max(1, ...counts.flat());

  return <section className="meal-rhythm" aria-labelledby="meal-rhythm-title">
    <div className="meal-rhythm-head"><div><span className="eyebrow">YOUR HABITS, MADE VISIBLE</span><h2 id="meal-rhythm-title">Your meal rhythm.</h2><p>See how your meal logging is spread across the last seven days.</p></div><strong>{total}<small> entries</small></strong></div>
    <div className="meal-rhythm-grid" role="table" aria-label="Meal logging activity by category and day">
      <div className="meal-rhythm-row meal-rhythm-labels" role="row"><span role="columnheader">MEAL</span>{days.map((day) => <span role="columnheader" key={day.toISOString()}>{day.toLocaleDateString(undefined, { weekday: "short" })}</span>)}</div>
      {categories.map((category, rowIndex) => <div className="meal-rhythm-row" role="row" key={category}><strong role="rowheader">{category}</strong>{days.map((day, dayIndex) => {
        const count = counts[dayIndex][rowIndex];
        return <span role="cell" key={day.toISOString()} title={category + " · " + day.toLocaleDateString() + " · " + count + " logged"} className="meal-rhythm-cell" style={{ background: count ? "rgba(66, 107, 74, " + (0.12 + count / max * 0.62) + ")" : "#f1f4ee", color: count > 0 ? "#294b38" : "#a0aa9f" }}>{count || "·"}</span>;
      })}</div>)}
    </div>
    <p className="meal-rhythm-note">This is a record of what you logged, not a nutritional assessment. Empty cells simply mean no entry was recorded.</p>
    <style>{`
      .meal-rhythm{margin:20px 0 26px;padding:24px 26px;background:#fff;border:1px solid #e8ede4;border-radius:19px;box-shadow:0 5px 18px #283b2808}
      .meal-rhythm-head{display:flex;justify-content:space-between;align-items:flex-start;gap:16px}.meal-rhythm-head h2{font:600 25px 'Playfair Display',serif;color:#2a3d2e;margin:7px 0 3px}.meal-rhythm-head p{font-size:11px;color:#879487;margin:0}.meal-rhythm-head>strong{font-size:24px;color:#334b37}.meal-rhythm-head>strong small{font-size:9px;color:#8c998d;font-weight:400}
      .meal-rhythm-grid{display:grid;gap:7px;margin-top:22px;overflow-x:auto}.meal-rhythm-row{display:grid;grid-template-columns:100px repeat(7,minmax(32px,1fr));gap:7px;min-width:390px;align-items:center}.meal-rhythm-row>strong{font-size:10px;color:#607360;font-weight:600}.meal-rhythm-labels{color:#98a296;font-size:8px;letter-spacing:.1em}.meal-rhythm-labels span{text-align:center}.meal-rhythm-cell{display:grid;place-items:center;min-height:34px;border-radius:8px;font-size:10px;font-weight:700}
      .meal-rhythm-note{margin:13px 0 0;color:#9aa49a;font-size:9px;line-height:1.6}
      @media(max-width:560px){.meal-rhythm{padding:18px}.meal-rhythm-head h2{font-size:22px}.meal-rhythm-row{grid-template-columns:76px repeat(7,minmax(32px,1fr));gap:5px}.meal-rhythm-cell{min-height:30px}}
    `}</style>
  </section>;
}
