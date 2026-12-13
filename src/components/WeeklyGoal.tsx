import { useNumberSetting } from "../hooks/useSetting";
import { percentOf, type JournalStats } from "../lib/nutrition";

export default function WeeklyGoal({ stats }: { stats: Pick<JournalStats, "weekDays" | "weekCount"> }) {
  const [goal, setGoal] = useNumberSetting("nourish:weekly-goal:v1", 5, 1, 7);
  const percent = Math.min(100, percentOf(stats.weekDays, goal));
  return (
    <section className="weekly-rhythm" aria-label="Weekly meal consistency">
      <div className="weekly-rhythm-copy">
        <span className="eyebrow">YOUR WEEK, AT A GLANCE</span>
        <h2>Small steps add up.</h2>
        <p>{stats.weekDays} of {goal} target days logged this week · {stats.weekCount} meals recorded.</p>
      </div>
      <div className="weekly-rhythm-progress">
        <div className="weekly-rhythm-track" role="progressbar" aria-label="Weekly meal logging goal" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}><span style={{ width: percent + "%" }} /></div>
        <div className="weekly-rhythm-controls">
          <span>Weekly goal</span>
          {[3, 5, 7].map((value) => <button type="button" key={value} className={goal === value ? "selected" : ""} aria-pressed={goal === value} onClick={() => setGoal(value)}>{value} days</button>)}
        </div>
      </div>
    </section>
  );
}
