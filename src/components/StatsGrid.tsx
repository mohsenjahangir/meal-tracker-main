import type { JournalStats } from "../lib/nutrition";

function StatCard({ label, value, suffix, icon }: { label: string; value: string; suffix?: string; icon: string }) {
  return (
    <article className="stat-card">
      <span className="stat-icon" aria-hidden="true">{icon}</span>
      <div><span className="stat-label">{label}</span><strong>{value}<small>{suffix}</small></strong></div>
    </article>
  );
}

export default function StatsGrid({ stats }: { stats: JournalStats }) {
  return (
    <section className="stats-grid" aria-label="Nutrition summary">
      <StatCard label="Meals logged" value={String(stats.count)} icon="🍽️" />
      <StatCard label="Calories logged" value={stats.calories.toLocaleString()} suffix="kcal" icon="⚡" />
      <StatCard label="Average per meal" value={String(stats.average)} suffix="kcal" icon="◉" />
      <StatCard label="Categories tried" value={String(stats.categories)} icon="✳" />
      <StatCard label="Current streak" value={String(stats.streak)} suffix="days" icon="🔥" />
    </section>
  );
}
