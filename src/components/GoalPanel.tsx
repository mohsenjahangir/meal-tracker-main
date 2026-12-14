import { percentOf } from "../lib/nutrition";

export default function GoalPanel({ todayCalories, todayCount, goal, onGoalChange }: { todayCalories: number; todayCount: number; goal: number; onGoalChange: (goal: number) => void }) {
  const percent = percentOf(todayCalories, goal);
  const remaining = Math.max(0, goal - todayCalories);
  return (
    <section className="goal-panel" aria-label="Daily calorie goal">
      <div className="goal-copy">
        <span className="eyebrow">TODAY&apos;S OVERVIEW · {new Date().toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" })}</span>
        <h2>{todayCalories.toLocaleString()} <small>/ {goal.toLocaleString()} kcal</small></h2>
        <p>{todayCount} meal{todayCount === 1 ? "" : "s"} logged today · {percent >= 100 ? "Daily target reached" : `${remaining.toLocaleString()} kcal to your target`}</p>
      </div>
      <div className="goal-control">
        <label htmlFor="daily-goal">Daily target</label>
        <div>
          <input id="daily-goal" type="number" min="500" max="6000" step="100" value={goal} onChange={(event) => { const value = Number(event.target.value); if (Number.isFinite(value) && value >= 500 && value <= 6000) onGoalChange(value); }} />
          <span>kcal</span>
        </div>
      </div>
      <div className="goal-presets" role="group" aria-label="Daily target presets">
        {[1500, 2000, 2500, 3000].map((value) => (
          <button type="button" key={value} className={goal === value ? "selected" : ""} aria-pressed={goal === value} onClick={() => onGoalChange(value)}>{value}</button>
        ))}
      </div>
      <div className="goal-track" role="progressbar" aria-label="Daily calorie goal progress" aria-valuenow={Math.min(percent, 100)} aria-valuemin={0} aria-valuemax={100}>
        <span style={{ width: Math.min(percent, 100) + "%" }} />
      </div>
      <span className="goal-percent">{percent}% of your daily target</span>
    </section>
  );
}
