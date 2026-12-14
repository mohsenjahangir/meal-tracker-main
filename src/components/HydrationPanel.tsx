import { useNumberSetting } from "../hooks/useSetting";
import { dayKey, percentOf } from "../lib/nutrition";

const WATER_GOAL_KEY = "nourish:water-goal:v1";

export default function HydrationPanel() {
  const [goal, setGoal] = useNumberSetting(WATER_GOAL_KEY, 2000, 500, 5000);
  // The key includes the date, so each day starts from zero and history is kept per day.
  const [water, setWater] = useNumberSetting("nourish:water:" + dayKey(new Date()), 0, 0, 10000);
  const percent = percentOf(water, goal);
  const add = (amount: number) => setWater((value) => value + amount);
  return (
    <section className="hydration-panel" aria-label="Daily hydration tracker">
      <div className="hydration-copy">
        <span className="eyebrow">SMALL HABITS, BIG DIFFERENCE</span>
        <h2>Stay hydrated.</h2>
        <label className="water-goal-control">Daily target <input type="number" min="500" max="5000" step="250" value={goal} onChange={(event) => { const value = Number(event.target.value); if (value >= 500 && value <= 5000) setGoal(value); }} /> ml</label>
        <p>Track your water intake throughout the day.</p>
        <strong>{water.toLocaleString()} <small>/ {goal.toLocaleString()} ml</small></strong>
      </div>
      <div className="hydration-progress">
        <div className="water-track" role="progressbar" aria-label="Daily water goal progress" aria-valuenow={Math.min(percent, 100)} aria-valuemin={0} aria-valuemax={100}>
          <span style={{ width: Math.min(percent, 100) + "%" }} />
        </div>
        <span>{percent}% of daily water goal</span>
        <div className="water-actions">
          <button type="button" onClick={() => add(-250)} disabled={water === 0}>Undo 250 ml</button>
          {[250, 500, 750].map((amount) => <button type="button" key={amount} onClick={() => add(amount)}>＋ {amount} ml</button>)}
          <button type="button" onClick={() => setWater(0)}>Reset today</button>
        </div>
      </div>
    </section>
  );
}
