import { useMemo } from "react";
import type { Meal } from "../types/meal";
import { lastDaysTotals, summariseWeek } from "../lib/nutrition";

export default function WeeklyCalorieTrend({ meals, goal }: { meals: Meal[]; goal: number }) {
  const days = useMemo(() => lastDaysTotals(meals), [meals]);
  const { total, loggedDays, average } = summariseWeek(days);
  const scale = Math.max(goal, ...days.map((day) => day.total), 1);
  const goalHeight = Math.min(100, (goal / scale) * 100);
  const description = days.map((day) => `${day.date.toLocaleDateString(undefined, { weekday: "long" })}: ${day.total} calories`).join("; ");
  return (
    <section className="weekly-panel" aria-label="Seven-day calorie overview">
      <div className="weekly-heading"><div><span className="eyebrow">A LITTLE PERSPECTIVE</span><h2>Your week, at a glance.</h2><p>Daily calories from the last seven days.</p></div><span className="weekly-range">LAST 7 DAYS</span></div>
      <div className="weekly-stats">
        <div><strong>{total.toLocaleString()}</strong><span>kcal logged</span></div>
        <div><strong>{average.toLocaleString()}</strong><span>average / logged day</span></div>
        <div><strong>{loggedDays}/7</strong><span>days with entries</span></div>
      </div>
      <div className="weekly-chart" role="img" aria-label={description}>
        <div className="weekly-goal-line" style={{ bottom: goalHeight + "%" }}><span>Daily goal</span></div>
        {days.map((day) => (
          <div className="weekly-day" key={day.key}>
            <div className="weekly-bar-area"><div className={day.total ? "weekly-bar has-data" : "weekly-bar"} style={{ height: day.total ? Math.max(4, (day.total / scale) * 100) + "%" : "3px" }} title={`${day.total.toLocaleString()} kcal`} /></div>
            <span>{day.date.toLocaleDateString(undefined, { weekday: "short" }).slice(0, 2)}</span>
          </div>
        ))}
      </div>
      <p className="weekly-footnote">A simple record of your entries — not a score. Your needs can vary from day to day.</p>
    </section>
  );
}
